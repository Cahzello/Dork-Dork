const searchEngineParams = {
  google: {
    base: "https://www.google.com/search?q=",
    langParam: "hl",
    dateParam: "tbs",
    dateValue: (key) => `qdr:${key}`,
  },
  bing: {
    base: "https://www.bing.com/search?q=",
    langParam: "setlang",
  },
  duckduckgo: {
    base: "https://duckduckgo.com/?q=",
    langParam: "kl",
    langFormatter: (code) => {
      const regions = {
        en: "us-en",
        ja: "jp-ja",
        ko: "kr-ko",
        zh: "cn-zh",
        id: "id-id",
        fr: "fr-fr",
        de: "de-de",
        es: "es-es",
      };
      return regions[code] || "wt-wt";
    },
  },
  brave: {
    base: "https://search.brave.com/search?q=",
    langParam: "ui_lang",
  },
  yandex: {
    base: "https://yandex.com/search/?text=",
    langParam: "lang",
    dateParam: "within",
    dateValue: (key) => ({ h: "1d", d: "1d", w: "1w", m: "1m", y: "1y" }[key] || ""),
  },
  baidu: {
    base: "https://www.baidu.com/s?wd=",
  },
};

let dorkBtn = document.getElementById("dork-button");
dorkBtn.addEventListener("click", () => dork());

let dorkInpt = document.getElementById("dork-input");
dorkInpt.addEventListener("keydown", (e) => {
  if (e.key === "Enter") dork();
});

let clearBtn = document.getElementById("clear-btn");
clearBtn.addEventListener("click", () => {
  document.getElementById("dork-input").value = "";
});

document.querySelectorAll(".op-btn").forEach((btn) => {
  btn.addEventListener("click", () => applyOperator(btn.dataset.op));
});

function applyOperator(op) {
  const input = document.getElementById("dork-input");
  const val = input.value.trim();
  if (op === "filetype") {
    const ext = prompt("File extension (e.g., pdf, zip, jpg):");
    if (ext) input.value = `filetype:${ext} ${val}`;
  } else {
    input.value = `${op}:"${val}"`;
  }
  input.focus();
}

function disableLoading() {
  const loader = document.getElementById("loading-wrapper");
  if (loader) loader.style.display = "none";
}

function buildSearchURL(text, extraClause) {
  const engine = document.getElementById("search-engine").value;
  const conf = searchEngineParams[engine];

  let query = text;
  if (document.getElementById("exact-match").checked) query = `"${query}"`;
  if (extraClause) query += ` ${extraClause}`;

  let url = conf.base + encodeURIComponent(query);

  const params = [];
  const lang = document.getElementById("language-select").value;
  if (lang && conf.langParam) {
    const val = conf.langFormatter ? conf.langFormatter(lang) : lang;
    params.push(`${conf.langParam}=${val}`);
  }

  const dateKey = document.getElementById("date-select").value;
  if (dateKey && conf.dateValue) {
    const val = conf.dateValue(dateKey);
    if (val) params.push(`${conf.dateParam}=${val}`);
  }

  if (params.length) url += `&${params.join("&")}`;
  return url;
}

async function dork() {
  const dorkInptValue = document.getElementById("dork-input").value.trim();
  if (dorkInptValue === "") {
    alert("Please enter a dork");
    return;
  }

  const result = document.getElementById("result");
  result.innerHTML = "";

  const loadingDiv = document.createElement("div");
  loadingDiv.className = "loader";
  loadingDiv.id = "loader";

  const wrapperDiv = document.createElement("div");
  wrapperDiv.style.height = "80vh";
  wrapperDiv.id = "loading-wrapper";
  wrapperDiv.style.display = "flex";
  wrapperDiv.style.justifyContent = "center";
  wrapperDiv.style.textAlign = "center";
  wrapperDiv.appendChild(loadingDiv);
  result.appendChild(wrapperDiv);

  try {
    const [sitesResponse, banlistResponse] = await Promise.all([
      fetch("./sites.json"),
      fetch("./banlist.json"),
    ]);

    const sitesData = await sitesResponse.json();
    const banlistData = await banlistResponse.json();

    const banSuffix = banlistData.sites.map((site) => `-site:${site}`).join(" ");

    const generalURL = buildSearchURL(dorkInptValue, banSuffix);
    result.appendChild(renderResultItem(dorkInptValue, generalURL, true));

    for (const site of sitesData.sites) {
      const siteURL = buildSearchURL(dorkInptValue, `site:${site.domain} ${banSuffix}`);
      const item = renderResultItem(site.domain, siteURL, false);
      renderAccordion(site.category, item);
    }
  } catch (error) {
    console.error("Error fetching data:", error);
  } finally {
    disableLoading();
  }
}

function renderResultItem(title, url, isGeneral) {
  const div1 = document.createElement("div");
  div1.className = "item";
  if (isGeneral) div1.style.width = "90vw";

  const h2 = document.createElement("h2");
  h2.id = "domain-name";
  h2.textContent = title;

  const div2 = document.createElement("div");
  const a = document.createElement("a");
  a.href = url;
  a.textContent = url;
  a.target = "_blank";

  const h3 = document.createElement("h3");
  h3.appendChild(a);
  div2.appendChild(h3);
  div1.appendChild(h2);
  div1.appendChild(div2);

  return div1;
}

let checkboxIdNum = 1;
function renderAccordion(category, item) {
  let accordion = document.getElementById(category);
  if (accordion) {
    accordion.appendChild(item);
    return;
  }

  const accordionDiv = document.createElement("div");
  accordionDiv.className = "accordion";

  const tabDiv = document.createElement("div");
  tabDiv.className = "tab";

  const inputCheckbox = document.createElement("input");
  inputCheckbox.type = "checkbox";
  inputCheckbox.name = "accordion-1";
  inputCheckbox.id = `cb${checkboxIdNum}`;

  const label = document.createElement("label");
  label.htmlFor = `cb${checkboxIdNum}`;
  label.className = "tab__label";
  label.textContent = category.toUpperCase();

  const contentDiv = document.createElement("div");
  contentDiv.className = "tab__content";
  contentDiv.id = category;
  contentDiv.appendChild(item);

  tabDiv.appendChild(inputCheckbox);
  tabDiv.appendChild(label);
  tabDiv.appendChild(contentDiv);
  accordionDiv.appendChild(tabDiv);

  const resultDiv = document.getElementById("result");
  resultDiv.appendChild(accordionDiv);
  checkboxIdNum++;
}
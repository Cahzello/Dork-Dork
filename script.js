let dorkBtn = document.getElementById("dork-button");
dorkBtn.addEventListener("click", (e) => {
  dork();
});

let dorkInpt = document.getElementById("dork-input");
dorkInpt.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    dork();
  }
});

let clearBtn = document.getElementById("clear-btn");
clearBtn.addEventListener("click", (e) => {
  document.getElementById("dork-input").value = "";
});



function disableLoading() {
  let loader = document.getElementById('loading-wrapper');
  loader.style.display = "none";
}

function sleep(time) {
  return new Promise((resolve) => setTimeout(resolve, time));
}

async function dork() {
  let dorkInptValue = document.getElementById("dork-input").value;
  if (dorkInptValue === "") {
    alert("Please enter a dork");
    return;
  }

  let result = document.getElementById("result");
  result.innerHTML = "";

  //loading logic
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'loader';
  loadingDiv.id = 'loader';

  const wrapperDiv = document.createElement('div');
  wrapperDiv.style.height = '80vh';
  wrapperDiv.id = "loading-wrapper";
  wrapperDiv.style.display = "flex";
  wrapperDiv.style.justifyContent = "center";
  wrapperDiv.style.textAlign = "center";
  wrapperDiv.appendChild(loadingDiv);

  // result.appendChild(whiteDiv);
  result.appendChild(wrapperDiv);

  // for debug loading animation
  // await sleep(3400)

  searchEngine = document.getElementById("search-engine").value;

  let stringURL = "";
  switch (searchEngine) {
    case "google":
      stringURL = "https://google.com/search?q=";
      break;
    case "bing":
      stringURL = "https://www.bing.com/search?q=";
      break;
    case "duckduckgo":
      stringURL = "https://duckduckgo.com/?q=";
      break;
    case "brave":
      stringURL = "https://search.brave.com/search?q=";
      break;
    case "yandex":
      stringURL = "https://yandex.com/search/?text=";
      break;
    case "baidu":
      stringURL = "https://www.baidu.com/s?wd=";
      break;
  }
  stringURL = stringURL + `${dorkInptValue}`;

  try {
    const [sitesResponse, banlistResponse] = await Promise.all([
      fetch("./sites.json"),
      fetch("./banlist.json"),
    ]);

    const sitesData = await sitesResponse.json();
    const banlistData = await banlistResponse.json();

    let banSuffix = "";
    banlistData.sites.forEach(site => {
      banSuffix += ` -site:${site}`;
    });

    let htmlStructure = await renderResultItem(dorkInptValue, stringURL, "", banSuffix)
    result.appendChild(htmlStructure);

    for (const site of sitesData.sites) {
      let item = await renderResultItem(dorkInptValue, stringURL, site.domain, "");
      renderAccordion(site.category, item);
    }
  } catch (error) {
    console.error("Error fetching data:", error);
  } finally {
    disableLoading();
  }
}

async function renderResultItem(dorkInpt, stringURL, site, banlist) {
  let finalURL = `${stringURL} site%3A${site}`;
  if (site === "") finalURL = ` ${stringURL} ${banlist}`;

  div1 = document.createElement("div");
  div1.className = "item";
  if (site === "") div1.style.width = "90vw";

  h2 = document.createElement("h2");
  h2.id = "domain-name";
  h2.textContent = site;
  if (site === "") h2.textContent = dorkInpt;

  div2 = document.createElement("div");
  a = document.createElement("a");
  a.href = finalURL;
  a.textContent = finalURL;
  a.target = "_blank";

  h3 = document.createElement("h3");
  h3.appendChild(a);

  div2.appendChild(h3);

  div1.appendChild(h2);
  div1.appendChild(div2);

  return div1
}

let checkboxIdNum = 1;
function renderAccordion(category, item) {
  let accordion = document.getElementById(category);
  if (accordion) {
    accordion.appendChild(item);
    return;
  }

  const accordionDiv = document.createElement('div');
  accordionDiv.className = 'accordion';

  const tabDiv = document.createElement('div');
  tabDiv.className = 'tab';

  const inputCheckbox = document.createElement('input');
  inputCheckbox.type = 'checkbox';
  inputCheckbox.name = 'accordion-1';
  inputCheckbox.id = `cb${checkboxIdNum}`;

  const label = document.createElement('label');
  label.htmlFor = `cb${checkboxIdNum}`;
  label.className = 'tab__label';
  label.textContent = category.toUpperCase();

  const contentDiv = document.createElement('div');
  contentDiv.className = 'tab__content';
  contentDiv.id = category
  contentDiv.appendChild(item);

  tabDiv.appendChild(inputCheckbox);
  tabDiv.appendChild(label);
  tabDiv.appendChild(contentDiv);
  accordionDiv.appendChild(tabDiv);

  resultDiv = document.getElementById("result");
  resultDiv.appendChild(accordionDiv);
  checkboxIdNum++;

}

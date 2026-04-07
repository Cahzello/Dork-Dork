document.addEventListener("DOMContentLoaded", () => {
  function dork() {
    dorkInpt = document.getElementById("dork-input").value;
    if (dorkInpt === "") {
      alert("Please enter a dork");
      return;
    }

    result = document.getElementById("result");
    result.innerHTML = "";
    searchEngine = document.getElementById("search-engine").value;

    stringURL = "";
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
    stringURL = stringURL + dorkInpt;

    const getRenderedSites = async () => {
      const response = await fetch("./sites.json");
      const data = await response.json();
      return Promise.all(data.sites);
    }

    getRenderedSites().then((sites) => {
      sites.forEach((site) => {
        // renderResultItem(dorkInpt, stringURL, site);
      })
    })

    renderResultItem(dorkInpt, stringURL, "");
  }

  function renderResultItem(dorkInpt, stringURL, site) {
    finalURL = `${stringURL} site%3A${site}`;
    if (site === "") finalURL = stringURL;

    div1 = document.createElement("div");
    div1.className = "item";
    
    h2 = document.createElement("h2");
    h2.id = "domain-name";
    h2.textContent = dorkInpt + " - " + site;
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
    
    result = document.getElementById("result");
    result.appendChild(div1);

  }

  dorkBtn = document.getElementById("dork-button");
  dorkBtn.addEventListener("click", (e) => {
    dork();
  });

  dorkInpt = document.getElementById("dork-input");
  dorkInpt.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      dork();
    }
  });

  clearBtn = document.getElementById("clear-btn");
  clearBtn.addEventListener("click", (e) => {
    document.getElementById("dork-input").value = "";
  });

});

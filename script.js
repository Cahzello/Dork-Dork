document.addEventListener("DOMContentLoaded", () => {
  function dork() {
    dorkInpt = document.getElementById("dork-input").value;

    stringURL = "https://google.com/search?q=" + dorkInpt;

    const getRenderedSites = async () => {
      const response = await fetch("./sites.json");
      const data = await response.json();
      return Promise.all(data.sites);
    }

    getRenderedSites().then((sites) => {
      sites.forEach((site) => {
        renderResultItem(dorkInpt, stringURL, site);
      })
    })

  }

  function renderResultItem(dorkInpt, stringURL, site) {
    finalURL = `${stringURL} site%3A${site}`;

    div1 = document.createElement("div");
    div1.className = "item";
    
    h2 = document.createElement("h2");
    h2.id = "domain-name";
    h2.textContent = dorkInpt + " - " + site;

    div2 = document.createElement("div");
    a = document.createElement("a");
    a.href = finalURL;
    a.textContent = finalURL;
    a.target = "_blank";

    h3 = document.createElement("h3");
    h3.appendChild(a);

    button = document.createElement("button");
    button.id = "open";
    button.textContent = "Open in new tab";
    button.addEventListener("click", () => {
      window.open(finalURL, "_blank");
    })

    div2.appendChild(h3);
    div2.appendChild(button);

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

});

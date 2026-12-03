// Fill repository cards (_includes/repository/repo.html) with data from the GitHub API.
// Results are cached in sessionStorage to stay well under the unauthenticated rate limit.
// On any failure the card simply keeps its static name + link.
(function () {
  var LANG_COLORS = {
    Python: "#3572A5", "Jupyter Notebook": "#DA5B0B", JavaScript: "#f1e05a", TypeScript: "#3178c6",
    "C++": "#f34b7d", C: "#555555", Cuda: "#3A4E3A", Shell: "#89e051", HTML: "#e34c26",
    CSS: "#563d7c", MATLAB: "#e16737", Java: "#b07219", Go: "#00ADD8", Rust: "#dea584",
  };

  function render(card, data) {
    if (data.description) card.querySelector(".repo-card-desc").textContent = data.description;
    if (data.language) {
      var lang = card.querySelector(".repo-card-lang");
      lang.querySelector(".repo-card-lang-name").textContent = data.language;
      lang.querySelector(".repo-card-lang-dot").style.backgroundColor = LANG_COLORS[data.language] || "#8b949e";
      lang.hidden = false;
    }
    [["stars", data.stargazers_count], ["forks", data.forks_count]].forEach(function (pair) {
      if (pair[1] > 0) {
        var el = card.querySelector(".repo-card-" + pair[0]);
        el.querySelector("span").textContent = pair[1];
        el.hidden = false;
      }
    });
  }

  document.querySelectorAll(".repo-card[data-repo]").forEach(function (card) {
    var repo = card.getAttribute("data-repo");
    var key = "repo-card:" + repo;
    try {
      var cached = sessionStorage.getItem(key);
      if (cached) return render(card, JSON.parse(cached));
    } catch (e) {}
    fetch("https://api.github.com/repos/" + repo)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var data = { description: d.description, language: d.language, stargazers_count: d.stargazers_count, forks_count: d.forks_count };
        try { sessionStorage.setItem(key, JSON.stringify(data)); } catch (e) {}
        render(card, data);
      })
      .catch(function () {});
  });
})();


const highScoresList = document.getElementById("high-scores-list");
const clearScoresButton = document.getElementById("clear-scores");

function displayHighScores() {
    const highScores = JSON.parse(localStorage.getItem("highScores")) || [];

    highScoresList.innerHTML = "";

    if (highScores.length === 0) {
        highScoresList.innerHTML =
            "<p class='text-center'>No high scores yet. Play a quiz first!</p>";
        return;
    }

    const list = document.createElement("ol");
    list.style.fontSize = "1.8rem";
    list.style.padding = "2rem 3rem";

    highScores.forEach(player => {
        const item = document.createElement("li");
        item.style.marginBottom = "1.5rem";
        item.style.textAlign = "left";

        const name = document.createElement("strong");
        name.textContent = player.name;

        const details = document.createTextNode(
            ` — ${player.score}/100 (${player.date})`
        );

        item.append(name, details);
        list.appendChild(item);
    });

    highScoresList.appendChild(list);
}

clearScoresButton.addEventListener("click", () => {
    const confirmClear = confirm("Are you sure you want to clear all high scores?");

    if (confirmClear) {
        localStorage.removeItem("highScores");
        displayHighScores();
    }
});

displayHighScores();

const btnSend = document.getElementById("btnSend");
const resultValue = document.getElementById("resultValue");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");

let chart;

function saveToLocalStorage(data) {

    let history = JSON.parse(localStorage.getItem("bmiHistory")) || [];

    history.push(data);

    localStorage.setItem("bmiHistory", JSON.stringify(history));
}

function loadHistory() {

    let history = JSON.parse(localStorage.getItem("bmiHistory")) || [];

    historyList.innerHTML = "";

    history.slice().reverse().forEach(item => {

        let li = document.createElement("li");

        li.className = "list-group-item";

        li.innerHTML = `
            <strong>${item.date}</strong><br>
            Altura: ${item.height} m |
            Peso: ${item.weight} kg |
            IMC: ${item.bmi} |
            ${item.category}
        `;

        historyList.appendChild(li);
    });

    updateChart(history);
}

function updateChart(history) {

    const ctx = document.getElementById("bmiChart");

    const labels = history.map(item => item.date);
    const bmiValues = history.map(item => item.bmi);

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(ctx, {

        type: "line",

        data: {

            labels: labels,

            datasets: [
                {
                    label: "IMC",
                    data: bmiValues,
                    borderWidth: 2,
                    tension: 0.3
                }
            ]
        },

        options: {

            responsive: true,

            plugins: {
                legend: {
                    display: true
                }
            },

            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function validateInputs(height, weight) {

    if (!height || !weight) {

        alert("Preencha altura e peso.");

        return false;
    }

    if (height <= 0 || weight <= 0) {

        alert("Valores inválidos.");

        return false;
    }

    return true;
}

function sendData() {

    let height = document.getElementById("height").value;
    let weight = document.getElementById("weight").value;

    if (!validateInputs(height, weight)) {
        return;
    }

    const api = `https://bmicalculatorapi.vercel.app/api/bmi/${weight}/${height}`;

    fetch(api)

        .then(response => response.json())

        .then(data => {

            resultValue.innerHTML = `
                Altura: <strong>${data.height} m</strong><br>
                Peso: <strong>${data.weight} kg</strong><br>
                IMC: <strong>${data.bmi}</strong><br>
                Classificação: <strong>${data.Category}</strong>
            `;

            const resultData = {

                date: new Date().toLocaleString(),
                height: data.height,
                weight: data.weight,
                bmi: data.bmi,
                category: data.Category
            };

            saveToLocalStorage(resultData);

            loadHistory();
        })

        .catch(error => {

            resultValue.innerHTML = "Erro ao carregar dados";

            console.error(error);
        });
}

function clearHistory() {

    localStorage.removeItem("bmiHistory");

    loadHistory();
}

btnSend.addEventListener("click", sendData);

clearHistoryBtn.addEventListener("click", clearHistory);

document.getElementById("year").innerText = new Date().getFullYear();

loadHistory();
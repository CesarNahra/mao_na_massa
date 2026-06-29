const btnSend = document.getElementById("btnSend");
const resultValue = document.getElementById("resultValue");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");
const searchHistory = document.getElementById("searchHistory");
const exportPDF = document.getElementById("exportPDF");
const darkMode = document.getElementById("darkMode");

let chart;

function toggleDarkMode(){

    document.body.classList.toggle(
        "dark-mode"
    );

    const enabled =
        document.body.classList.contains(
            "dark-mode"
        );

    localStorage.setItem(
        "darkMode",
        enabled
    );

}

function saveToAPI(data) {

    fetch("http://localhost:3000/history", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(data => console.log(data))
    .catch(error => console.error(error));
}

function saveToLocalStorage(data) {

    let history = JSON.parse(localStorage.getItem("bmiHistory")) || [];

    history.push(data);

    localStorage.setItem("bmiHistory", JSON.stringify(history));
}


function renderHistory(history) {

    historyList.innerHTML = "";

    history
        .slice()
        .reverse()
        .forEach(item => {

            let li = document.createElement("li");

            li.className = "list-group-item";

            li.innerHTML = `

                <strong>${item.date}</strong><br>

                Altura: ${item.height} m <br>

                Peso: ${item.weight} kg <br>

                IMC: ${item.bmi} <br>

                Classificação: ${item.category}

                <div class="text-end mt-3">

                    <button
                        class="btn btn-outline-danger btn-sm"
                    >
                        Excluir
                    </button>

                </div>

            `;

            const button = li.querySelector("button");

            button.addEventListener("click", () => {

                if(confirm("Deseja realmente excluir este item?")) {
                    deleteHistoryItem(item.id);
                }
            });
            historyList.appendChild(li);
        });
}

function deleteHistoryItem(id) {

    fetch(
        `http://localhost:3000/history/${id}`,
        {
            method: "DELETE"
        }
    )
    .then(() => loadHistory());

}

function loadHistory() {

    fetch("http://localhost:3000/history")

        .then(response => response.json())

        .then(history => {

            renderHistory(history);

            updateChart(history);
            updateDashboard(history);
        });
}

function filterHistory() {

    const text =
        searchHistory.value.toLowerCase();

    let history =
        JSON.parse(
            localStorage.getItem("bmiHistory")
        ) || [];

    const filteredHistory = history.filter(item =>

        item.date.toLowerCase().includes(text)

        ||

        item.category.toLowerCase().includes(text)

        ||

        item.height.toString().includes(text)

        ||

        item.weight.toString().includes(text)

        ||

        item.bmi.toString().includes(text)

    );

    renderHistory(filteredHistory);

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

function updateDashboard(history) {

    if (history.length === 0) {

        document.getElementById("totalRequests").innerText = 0;
        document.getElementById("lastBMI").innerText = "--";
        document.getElementById("maxBMI").innerText = "--";
        document.getElementById("minBMI").innerText = "--";
        document.getElementById("averageBMI").innerText = "--";
        document.getElementById("lastCategory").innerText = "--";

        return;
    }

    const bmiValues = history.map(item => Number(item.bmi));

    const total = history.length;

    const max = Math.max(...bmiValues);

    const min = Math.min(...bmiValues);

    const average =
        bmiValues.reduce((a, b) => a + b, 0) / total;

    const last = history[history.length - 1];

    document.getElementById("totalRequests").innerText = total;

    document.getElementById("lastBMI").innerText =
        last.bmi;

    document.getElementById("maxBMI").innerText =
        max.toFixed(1);

    document.getElementById("minBMI").innerText =
        min.toFixed(1);

    document.getElementById("averageBMI").innerText =
        average.toFixed(1);

    document.getElementById("lastCategory").innerText =
        last.category;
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

            console.log("API IMC respondeu");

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

            console.log("Vai salvar LocalStorage");

            saveToLocalStorage(resultData);

            console.log("Vai salvar API");

            saveToAPI(resultData);

            console.log("Vai carregar histórico");

            loadHistory();

            console.log("Terminou");

        })

        .catch(error => {

            resultValue.innerHTML = "Erro ao carregar dados";

            console.error(error);
        });
}

function clearHistory() {
    fetch("http://localhost:3000/history", {
        method: "DELETE"
    })
        .then(() => loadHistory());
}

function exportHistoryPDF() {

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF();

    let history =
        JSON.parse(
            localStorage.getItem("bmiHistory")
        ) || [];

    pdf.setFontSize(18);

    pdf.text(
        "Historico de IMC",
        20,
        20
    );

    pdf.setFontSize(12);

    let y = 35;

    history.forEach(item => {

        pdf.text(

            `Data: ${item.date}`,

            20,

            y

        );

        y += 8;

        pdf.text(

            `Altura: ${item.height} m`,

            20,

            y

        );

        y += 8;

        pdf.text(

            `Peso: ${item.weight} kg`,

            20,

            y

        );

        y += 8;

        pdf.text(

            `IMC: ${item.bmi}`,

            20,

            y

        );

        y += 8;

        pdf.text(

            `Categoria: ${item.category}`,

            20,

            y

        );

        y += 15;

        if (y > 260) {

            pdf.addPage();

            y = 20;

        }

    });

    pdf.save("historico-imc.pdf");

}

if(

    localStorage.getItem("darkMode") === "true"

){

    document.body.classList.add(
        "dark-mode"
    );

}

btnSend.addEventListener("click", sendData);

clearHistoryBtn.addEventListener("click", clearHistory);

document.getElementById("year").innerText = new Date().getFullYear();

searchHistory.addEventListener("input", filterHistory);

exportPDF.addEventListener("click", exportHistoryPDF);

darkMode.addEventListener("click", toggleDarkMode);

loadHistory();
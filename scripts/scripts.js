function sendData() {
    let height = document.getElementById("height").value;
    let weight = document.getElementById("weight").value;

    let resultValue = document.getElementById("resultValue");

    const api = `https://bmicalculatorapi.vercel.app/api/bmi/${weight}/${height}`;

    fetch(api).then(response => response.json()).then(data => {
        resultValue.innerHTML = `
                <h2>Seus dados</h2>
                <p>Altura: <strong>${data.height} m</strong></p>
                <p>Peso: <strong>${data.weight} kg</strong></p>
                <p>Resultado: <strong>${data.bmi} kg/m2</strong></p>
                <p>Classificação: <strong>${data.Category}</strong></p>
            `;
            console.log(data);
    })
    .catch(error => {
        resultValue.innerHTML = "Erro ao carregar dados";
        console.error("Error:", error);
    });
}


let btnSend = document.getElementById("btnSend");
btnSend.addEventListener("click", sendData)
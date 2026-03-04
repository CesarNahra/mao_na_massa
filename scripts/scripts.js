function sendData() {
    let height = document.getElementById("height").value;
    let weight = document.getElementById("weight").value;

    let resultValue = document.getElementById("resultValue");

    const api = `https://bmicalculatorapi.vercel.app/api/bmi/${weight}/${height}`;

    fetch(api).then(response => response.json()).then(data => {
        resultValue.innerHTML = `
                <h2>Your data</h2>
                <p>Your height: <strong>${data.height} m</strong></p>
                <p>Your weight: <strong>${data.weight} kg</strong></p>
                <p>Result: <strong>${data.bmi} kg/m2</strong></p>
                <p>Classification: <strong>${data.Category}</strong></p>
            `;
            console.log(data);
    })
    .catch(error => {
        resultValue.innerHTML = "Error fetching data.";
        console.error("Error:", error);
    });
}


let btnSend = document.getElementById("btnSend");
btnSend.addEventListener("click", sendData)
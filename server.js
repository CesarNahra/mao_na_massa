const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

const DATABASE_PATH = "./database/bmi-history.json";

app.get("/history", (req, res) => {

    const data = fs.readFileSync(
        DATABASE_PATH,
        "utf-8"
    );

    const history = JSON.parse(data);

    res.status(200).json(history);
});

app.post("/history", (req, res) => {

    const newRecord = req.body;

    const data = fs.readFileSync(
        DATABASE_PATH,
        "utf-8"
    );

    const history = JSON.parse(data);

    history.push(newRecord);

    fs.writeFileSync(
        DATABASE_PATH,
        JSON.stringify(history, null, 4)
    );

    res.status(201).json({
        message: "Registro salvo com sucesso"
    });
});

app.delete("/history", (req, res) => {

    fs.writeFileSync(
        DATABASE_PATH,
        JSON.stringify([], null, 4)
    );

    res.status(200).json({
        message: "Histórico removido"
    });
});

app.listen(3000, () => {

    console.log(
        "Servidor rodando em http://localhost:3000"
    );
});
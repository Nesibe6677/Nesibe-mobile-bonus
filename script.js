
function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
        alert("Login we parol giriziň!");
        return;
    }

    localStorage.setItem("nesibeUser", username);

    document.getElementById("login").style.display = "none";
    document.getElementById("dashboard").style.display = "block";

    alert("Hoş geldiňiz, " + username + "!");
}

function logout() {
    document.getElementById("login").style.display = "block";
    document.getElementById("dashboard").style.display = "none";
}

const denominations = [20, 30, 40, 50, 60, 70, 80, 100];

function getBonusData() {
    return JSON.parse(localStorage.getItem("nesibeBonusData") || "{}");
}

function saveBonusData(data) {
    localStorage.setItem("nesibeBonusData", JSON.stringify(data));
}

function addPoints(amount) {
    const phone = document.getElementById("phone").value.trim();

    if (!phone) {
        alert("Müşderiniň telefon belgisini giriziň!");
        return;
    }

    const data = getBonusData();

    if (!data[phone]) {
        data[phone] = {};
    }

    if (!data[phone][amount]) {
        data[phone][amount] = 0;
    }

    data[phone][amount]++;

    saveBonusData(data);

    alert(
        phone + " belgili müşderä " +
        amount + " manatlyk 1 bonus berildi.\n" +
        "Jemi: " + data[phone][amount] + " bal."
    );
}

function getCustomerPoints(phone) {
    const data = getBonusData();
    return data[phone] || {};
}

function redeemBonus(phone, amount, type) {
    const data = getBonusData();

    if (!data[phone] || !data[phone][amount]) {
        alert("Bonus ýeterlik däl!");
        return;
    }

    const required = type === "glass" ? 5 : 8;

    if (data[phone][amount] < required) {
        alert("Bu sowgat üçin " + required + " bal gerek!");
        return;
    }

    data[phone][amount] -= required;
    saveBonusData(data);

    const gift = type === "glass" ? "Gorag aýnasy" : "Çehol";

    alert(
        "Gutlaýarys!\n" +
        gift + " mugt berildi.\n" +
        "Ulanylan bal: " + required
    );
}

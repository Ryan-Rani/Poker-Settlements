let players = [];

function refreshTable() {
  const tbody = document.querySelector("#players-table tbody");
  tbody.innerHTML = "";
  players.forEach((p, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.name}</td>
      <td>${p.buy_in.toFixed(2)}</td>
      <td>${p.final_amount.toFixed(2)}</td>
      <td><button data-idx="${idx}" class="remove-btn">x</button></td>
    `;
    tbody.appendChild(tr);
  });
  document.querySelectorAll(".remove-btn").forEach(b => {
    b.onclick = (e) => {
      const i = parseInt(e.target.dataset.idx);
      players.splice(i,1);
      refreshTable();
    };
  });
}

document.getElementById("add-btn").onclick = () => {
  const name = document.getElementById("name").value.trim();
  const buy_in = parseFloat(document.getElementById("buyin").value);
  const final_amount = parseFloat(document.getElementById("final").value);
  if (!name || isNaN(buy_in) || isNaN(final_amount)) {
    document.getElementById("error").textContent = "Name, buy-in, and final amount are required.";
    return;
  }
  document.getElementById("error").textContent = "";
  // update if exists
  const existing = players.find(p => p.name.toLowerCase() === name.toLowerCase());
  if (existing) {
    existing.buy_in = buy_in;
    existing.final_amount = final_amount;
  } else {
    players.push({name, buy_in, final_amount});
  }
  refreshTable();
};

document.getElementById("settle-btn").onclick = async () => {
  if (players.length === 0) {
    document.getElementById("error").textContent = "Add at least one player.";
    return;
  }
  document.getElementById("error").textContent = "";
  const resp = await fetch("/settle", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({players})
  });
  const data = await resp.json();
  if (!resp.ok) {
    document.getElementById("error").textContent = data.error || "Unknown error.";
    document.getElementById("result").style.display = "none";
    return;
  }
  // show nets
  const netsDiv = document.getElementById("nets");
  netsDiv.innerHTML = "";
  data.nets.forEach(n => {
    const d = document.createElement("div");
    d.textContent = `${n.name}: ${n.net >= 0 ? "+" : ""}${n.net.toFixed(2)}`;
    netsDiv.appendChild(d);
  });
  // show transactions
  const txDiv = document.getElementById("transactions");
  txDiv.innerHTML = "";
  data.transactions.forEach(t => {
    const d = document.createElement("div");
    d.className = "transaction";
    d.textContent = `${t.payer} pays ${t.receiver}: $${t.amount.toFixed(2)}`;
    txDiv.appendChild(d);
  });
  document.getElementById("result").style.display = "block";
};

from flask import Flask, render_template, request, jsonify
from settlement import compute_settlement

app = Flask(__name__)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/settle", methods=["POST"])
def settle():
    data = request.get_json()
    players = data.get("players", [])
    # basic validation
    if not players or not isinstance(players, list):
        return jsonify({"error": "Invalid payload"}), 400
    try:
        # ensure numeric
        normalized = []
        for p in players:
            name = p.get("name", "").strip()
            buy_in = float(p.get("buy_in", 0))
            final = float(p.get("final_amount", 0))
            if not name:
                return jsonify({"error": "Empty name"}), 400
            normalized.append({"name": name, "buy_in": buy_in, "final_amount": final})
        transactions = compute_settlement(normalized)
        return jsonify({"transactions": transactions, "nets": [
            {"name": p["name"], "net": round(p["final_amount"] - p["buy_in"],2)} for p in normalized
        ]})
    except ValueError as ve:
        return jsonify({"error": str(ve)}), 400
    except Exception as e:
        return jsonify({"error": "Unexpected error: " + str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True)

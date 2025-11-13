from flask import Flask, render_template, request, jsonify
from answer_engine import answer_question
import random

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/ask", methods=["POST"])
def ask():
    data = request.get_json(force=True)
    question = data.get("question", "")
    if question == "quiz_mode_trigger":
        sample_q = random.choice(list(answer_question.__globals__["qa_data"].keys()))
        return jsonify({"answer": f"🧠 Quiz Question: {sample_q}"})
    answer = answer_question(question)
    return jsonify({"answer": answer})

if __name__ == "__main__":
    app.run(debug=True)

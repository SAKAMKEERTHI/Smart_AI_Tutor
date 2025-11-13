import json
import pyttsx3
import speech_recognition as sr
from difflib import get_close_matches

# ---------------------------
# Load Q&A data from JSON file
# ---------------------------
try:
    with open("qa_data.json", "r") as f:
        qa_data = json.load(f)
except FileNotFoundError:
    qa_data = {}

# ---------------------------
# Text-to-Speech setup
# ---------------------------
def speak(text):
    print("Tutor:", text)
    engine = pyttsx3.init()
    engine.say(text)
    engine.runAndWait()
    engine.stop()

# ---------------------------
# Answer Logic
# ---------------------------
def answer_question(question):
    question = question.lower()

    # Exact match
    if question in qa_data:
        return qa_data[question]

    # Fuzzy match
    matches = get_close_matches(question, qa_data.keys(), n=1, cutoff=0.6)
    if matches:
        return qa_data[matches[0]]

    # No match
    return "Sorry, I don't know the answer to that yet."

# ---------------------------
# Voice Input
# ---------------------------
def listen():
    r = sr.Recognizer()
    with sr.Microphone() as source:
        print("Listening...")
        audio = r.listen(source)
        print("Audio captured!")
    try:
        return r.recognize_google(audio).lower()
    except:
        return "Sorry, I didn't catch that."

# ---------------------------
# Main Program Loop
# ---------------------------
def main():
    print("Welcome to Offline Smart Tutor")
    while True:
        mode = input("Enter your command (text/voice/quit): ").strip().lower()

        if mode == "quit":
            print("Goodbye!")
            break

        elif mode == "text":
            question = input("Ask me anything: ").lower()
            answer = answer_question(question)
            speak(answer)

        elif mode == "voice":
            question = listen()
            print("You asked:", question)
            answer = answer_question(question)
            speak(answer)

        else:
            print("Invalid option. Please type 'text', 'voice', or 'quit'.")

# ---------------------------
# Run the Tutor
# ---------------------------
if __name__ == "__main__":
    main()

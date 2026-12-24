import os
import time
from openai import OpenAI


def generate_headline(text, max_output_tokens=60):
    if not os.getenv("OPENAI_API_KEY"):
        return offline_headline(text)
    else:
        start = time.perf_counter()
        client = OpenAI()
        instructions="one short factual bug headline"
        response = client.responses.create(
            model=os.getenv("AI_MODEL","gpt-4o-mini"),
            input=text,
            instructions=instructions,
            max_output_tokens=max_output_tokens,
        )
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        result = headline_result(response.status,response.output_text)
        Ai_dict = {
            "headline": result,
            "status": response.status,
            "model": response.model,
            "elapsed_ms": elapsed_ms
        }

        if response.usage:
            Ai_dict["input_tokens"] = response.usage.input_tokens
            Ai_dict["output_tokens"] = response.usage.output_tokens
        else:
            Ai_dict["input_tokens"] = None
            Ai_dict["output_tokens"] = None
        return Ai_dict
    
    

def offline_headline(text, status="completed"):
    start = time.perf_counter()
    fix_headline = "[offline] " + text[:40]
    result = headline_result(status,fix_headline)
    elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
    Ai_dict = {
        "headline": result,
        "status": status,
        "model": "offline-fixture",
        "input_tokens": 0,
        "output_tokens": 0,
        "elapsed_ms": elapsed_ms
    }

    return Ai_dict
    
def headline_result(status,text):
    if status == "completed" and text is not None and text.strip() :
        return text.strip()
    else:
        return "fallback"
        

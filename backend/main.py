from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def home_test():
    return {"Hello": "World"}

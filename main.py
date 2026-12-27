import asyncio
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from aiogram import Bot, Dispatcher
from aiogram.filters import CommandStart
from aiogram.types import Message, InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
import uvicorn

logging.basicConfig(level=logging.INFO)
TOKEN = os.getenv("BOT_TOKEN")
WEBAPP_URL = os.getenv("WEBAPP_URL", "").rstrip("/")
BASE_DIR = Path(__file__).resolve().parent

if not TOKEN:
    raise RuntimeError("Не задан BOT_TOKEN. Добавьте токен в переменные окружения.")

bot = Bot(token=TOKEN)
dp = Dispatcher()

@dp.message(CommandStart())
async def start(message: Message):
    if not WEBAPP_URL.startswith("https://"):
        await message.answer(
            "Привет! 🌹\nБот почти готов. Для открытия анимации нужно указать "
            "публичный HTTPS-адрес сайта в переменной WEBAPP_URL."
        )
        return

    keyboard = InlineKeyboardMarkup(inline_keyboard=[[
        InlineKeyboardButton(
            text="🌹 Открыть для тебя",
            web_app=WebAppInfo(url=WEBAPP_URL)
        )
    ]])
    await message.answer(
        "У меня есть кое-что особенное для тебя… ✨\n\n"
        "Нажми на кнопку — и пусть этот маленький момент будет только твоим.",
        reply_markup=keyboard
    )

@asynccontextmanager
async def lifespan(app: FastAPI):
    polling = asyncio.create_task(dp.start_polling(bot))
    yield
    polling.cancel()
    try:
        await polling
    except asyncio.CancelledError:
        pass
    await bot.session.close()

app = FastAPI(title="Rose Telegram Bot", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=BASE_DIR / "web"), name="static")

@app.get("/")
async def home():
    return FileResponse(BASE_DIR / "web" / "index.html")

if __name__ == "__main__":
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run(app, host="0.0.0.0", port=port)

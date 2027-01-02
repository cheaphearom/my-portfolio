"""Speaks one Khmer line. Used by khmer.ts: python khmer.py out.wav speed < text"""
import sys

from kh_tts import KhmerTTS

text = sys.stdin.buffer.read().decode("utf-8")
voice = KhmerTTS("bopha")
voice.save(voice.synthesize(text, speed=float(sys.argv[2])), sys.argv[1])

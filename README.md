# Рил «Как делать вирусные мультики в Claude»

Вертикальный мультик 1080×1920, 60 fps, 56 секунд. Собран на Remotion.

| Что | Где |
| --- | --- |
| Кот и его позы | `src/reel/Cat.tsx` |
| Материалы: плоский, пиксели, бумага, неон, пластилин | `src/reel/material.tsx` |
| Сцены | `src/reel/scenes1.tsx`, `src/reel/scenes2.tsx` |
| Текст озвучки и субтитров | `audio/lines.json` |
| Тайминги | `audio/timeline.py` |
| Музыка, эффекты, сведение | `audio/mix.py` |

```console
npm install
npm run dev      # предпросмотр
npm run audio    # пересобрать звук (python3: numpy, scipy, soundfile; ffmpeg)
npm run render   # out/reel.mp4
```

Озвучка: Piper, голос `ru_RU-dmitri-medium` (CC0). Чтобы записать новые реплики, нужны `piper-tts`, `sherpa-onnx` и модели из релизов `k2-fsa/sherpa-onnx`; путь к ним задаётся в `VOICE_MODELS`, затем `python3 audio/voice.py`.
Шрифты: Dela Gothic One, Golos Text, Pixelify Sans (OFL).

---

# Remotion video

<p align="center">
  <a href="https://github.com/remotion-dev/logo">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-dark.apng">
      <img alt="Animated Remotion Logo" src="https://github.com/remotion-dev/logo/raw/main/animated-logo-banner-light.gif">
    </picture>
  </a>
</p>

Welcome to your Remotion project!

## Commands

**Install Dependencies**

```console
npm install
```

**Start Preview**

```console
npm run dev
```

**Render video**

```console
npx remotion render
```

**Upgrade Remotion**

```console
npx remotion upgrade
```

## Docs

Get started with Remotion by reading the [fundamentals page](https://www.remotion.dev/docs/the-fundamentals).

## Help

We provide help on our [Discord server](https://discord.gg/6VzzNDwUwV).

## Issues

Found an issue with Remotion? [File an issue here](https://github.com/remotion-dev/remotion/issues/new).

## License

Note that for some entities a company license is needed. [Read the terms here](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).

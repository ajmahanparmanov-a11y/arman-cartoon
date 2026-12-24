# Рил «Как делать вирусные мультики в Claude»

Вертикальный мультик 1080×1920, 60 fps, 64 секунды. Собран на Remotion.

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

Озвучка: `audio/voiceover.flac`. Чтобы поставить другую, замени файл и запусти `python3 audio/align.py`: он нарежет запись по репликам и найдёт время каждого слова. Затем проверь паузы в `audio/timeline.py` и выполни `npm run audio`. Нужны `sherpa-onnx` и модель распознавания `sherpa-onnx-small-zipformer-ru-2024-09-18` из релизов `k2-fsa/sherpa-onnx`; путь к папке задаётся в `VOICE_MODELS`.
Черновой голос без записи делает `audio/voice.py` (Piper, `ru_RU-dmitri-medium`, CC0).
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

## Второй рил: «Почему у тебя только 300 просмотров»

Композиция `Views300`, 56 секунд. Сцены в `src/views/`, текст, голос и партитура в `audio/views300/`.
Звук: `npm run audio:views`, рендер: `npm run render:views`, кадры: `COMP=Views300 node tools/shots.mjs out/list.png 6 1 5 10`.
Своя озвучка: положи запись в `audio/views300/voiceover.flac`, запусти `python3 audio/align.py audio/views300`, затем `npm run audio:views`. Сцены сами подстроятся под длину реплик.

## Третий рил: «Колесо катастроф: 24 часа»

Композиция `Wheel24`, 45 секунд с черновым голосом. Сцены в `src/wheel/`, текст, голос и партитура в `audio/wheel/`.
Звук: `npm run audio:wheel`, рендер: `npm run render:wheel`. Своя озвучка ставится так же: `audio/wheel/voiceover.flac`, затем `python3 audio/align.py audio/wheel`.
Чтобы колесо остановилось на другой катастрофе, поменяй `PLAGUE` в `src/wheel/parts.tsx` и сцены блоков в `src/wheel/scenes.tsx`.

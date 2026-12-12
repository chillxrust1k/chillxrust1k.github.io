# Портфолио

Личный сайт с проектами. Каждый экран оформлен в стиле своего игрового жанра, страница доводится до следующего раздела при прокрутке (CSS scroll snap).

Открыть: https://chillxrust1k.github.io

## Разделы

| Экран | Стиль | Проект |
|---|---|---|
| Обо мне | кубический пиксельный мир | |
| 3D-витрина | магазин предметов | [3d-showcase](https://github.com/chillxrust1k/3d-showcase) |
| Кинотеатр | survival-хоррор | [AbsoluteCinema](https://github.com/chillxrust1k/AbsoluteCinema) |
| Игровой ИИ | терминал корпорации | [game-ai-playground](https://github.com/chillxrust1k/game-ai-playground) |
| Растр | уличный комикс | [raster-playground](https://github.com/chillxrust1k/raster-playground) |
| Звук DX9 | тёмный рисованный мир | [directx9-sound-demo](https://github.com/chillxrust1k/directx9-sound-demo) |
| Контакты | ар-деко | |

## Стек

HTML, CSS, JavaScript без сборки. 3D-модель на экране витрины подгружается из соседнего сайта `/3d-showcase/` через `<model-viewer>`, если он недоступен, показывается картинка.

## Локальный запуск

```bash
python -m http.server 8000
```

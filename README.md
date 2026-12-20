# RoadGuard AI

**Live pothole detection in your phone browser. It tags each pothole with GPS and severity and builds a repair map. Free to run, with no server.**

**Live demo:** https://roadguard-ai-ten.vercel.app/

<!-- Add screenshots here after copying them into a docs/ folder:
![Home](docs/home.png) ![Scan](docs/scan.png) ![Map](docs/map.png) -->

## The problem
Potholes cause accidents, vehicle damage and delays. Authorities usually learn about them only from complaints, with no clear data on where the worst damage is, so repairs are slow and uneven.

## The solution
A phone on a bike or in a car becomes a road survey tool:

1. **Detect:** a YOLOv8-nano model, trained on a public dataset, finds potholes in the live camera feed.
2. **Locate:** each detection is tagged with the phone's GPS position, shifted slightly forward along the direction of travel.
3. **Rate:** severity (low, medium, high) comes from how large the pothole appears in the frame.
4. **Map:** detections appear on a live map with the user's position.
5. **Report:** every saved pothole can be shared as a ready-made complaint message with a map link.

Everything runs **inside the browser**. The AI model runs on the phone through ONNX Runtime Web, so there are no server costs and it works with weak signal after the first visit.

## Features
- Live camera detection with boxes, confidence and severity colors
- Test with a single photo
- Auto-save with GPS, photo thumbnail and duplicate skipping (12 m)
- Home dashboard: totals, severity mix and worst spots
- Map with severity filters and a live "you are here" dot
- Reports list with status tracking (open, reported, fixed), sharing and CSV export
- "Pothole ahead" warning for previously saved potholes (beep and vibration)
- Installable offline app (PWA)
- Filters that reduce false alarms: confidence threshold, ignored top zone, minimum size, and two-frame confirmation

## How it works
```
Phone camera -> resize to 640x640 -> ONNX Runtime Web (YOLOv8-nano) -> boxes + NMS
                                                        |
GPS (watchPosition) -> look-ahead shift -> severity -> localStorage -> Leaflet map / reports / CSV
```

## Model results (held-out test split)

| Metric | Value |
|---|---|
| mAP@50 | 0.788 |
| mAP@50-95 | 0.486 |
| Precision | 0.813 |
| Recall | 0.714 |
| Inference speed | 4.2 ms per image on a Colab T4 GPU |
| Model size | about 12 MB (ONNX, 640x640 input, opset 12) |

- **Model:** YOLOv8-nano (Ultralytics), fine-tuned from COCO-pretrained weights.
- **Dataset:** "New pothole detection" from Roboflow Universe by Smartathon (Public Domain licence). The source labels used several spellings of the same class, so they were merged into a single `pothole` class before training.
- **Test split:** 1,054 images with 2,645 labeled potholes.

## Real-road results
> To be filled in after the road test. These are the numbers that show how the model behaves outside the dataset.

| Measure | Value |
|---|---|
| Route length and conditions | TBD |
| Real potholes on the route | TBD |
| Potholes detected | TBD |
| False alarms | TBD |
| Real-world recall | TBD |
| Real-world precision | TBD |
| Live FPS on phone (model and phone name) | TBD |

## Version 2 plan: model improvement
- Add photos from local roads, plus background images with no potholes (faces, manholes, shadows, crosswalks).
- Keep a separate local test set and report a **before vs after** table.
- Compare model size and speed trade-offs (640 FP32 against smaller or quantized versions).

## Tech stack
YOLOv8-nano, PyTorch, ONNX, ONNX Runtime Web, JavaScript, Leaflet, OpenStreetMap, Browser APIs (camera, geolocation, service worker), Google Colab for training, Vercel for hosting. All of it is free to use.

## Run locally
```bash
# put index.html, sw.js, manifest.json, the icons and pothole_v1.onnx in one folder
python -m http.server 8000
# open http://localhost:8000
```
The camera works only on `localhost` or an `https` link.

## Training
The notebook for dataset download, training, evaluation and ONNX export is in `ml/`. It runs on free Google Colab.

## Limitations
- The model can mistake faces, shadows or manholes for potholes. Real-world accuracy has not been measured yet.
- GPS accuracy on phones is about 5 to 10 m, so saved locations are approximate.
- Data is stored in the browser only. There is no shared database or user login yet.
- Speed depends on the phone, and detection range is limited, so it is a road survey aid and not a driver safety system.

## Roadmap
- Real-road benchmark and v2 model
- Shared cloud database and crowd confirmation
- "Possibly fixed" detection when a repaired spot is passed again
- Road health score per street

## Credits
Dataset: Smartathon, "New pothole detection", Roboflow Universe. Built by *(your name)*.

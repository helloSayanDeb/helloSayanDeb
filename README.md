<img align="right" width="92" height="92" src="public/rosette.svg" alt="">

# Sayan Deb

**Software developer** · Kolkata, India

I build tools for writing, electronics, and data analysis. I study Electronics and Communication Engineering at Heritage Institute of Technology.

[Portfolio](https://debsayan.vercel.app/) · [Blog](https://debsayan.vercel.app/blog) · [Résumé](https://debsayan.vercel.app/resume) · [Email](mailto:sayandeb2006@gmail.com) · [X](https://x.com/helloSayanDeb) · [LinkedIn](https://www.linkedin.com/in/hellosayandeb) · [Telegram](https://t.me/helloSayanDeb)

### Selected work

**[Vezquill](https://vezquill.vercel.app)** · [Source](https://github.com/helloSayanDeb/latex-editor)<br>
Write LaTeX and see the compiled PDF beside your source. The editor, TeX engine, and files stay on your machine.

**[GestureLite](https://gesture-bulb.vercel.app)** · [Source](https://github.com/helloSayanDeb/gesture-bulb)<br>
Control a WebGL lamp with your webcam. Pinch to adjust brightness, open your palm to switch power, and rotate your wrist to steer the light.

**[ArthaDvisor](https://arthadvisor.vercel.app)** · [Source](https://github.com/helloSayanDeb/ArthaDvisor)<br>
Compare Indian mutual funds, check which stocks they share, and simulate portfolio risk in the browser.

**[IoT Schematic Canvas](https://custom-eda-iot.vercel.app)** · [Source](https://github.com/helloSayanDeb/custom-eda-iot)<br>
Wire up an I²C circuit on a canvas and catch pin conflicts before connecting the hardware.

<details>
<summary>Research portals and Bluetooth telemetry · 3 private repositories</summary>

- **[NIARS Research Portal](https://niars.vercel.app)** houses research divisions and a searchable monograph archive.
- **[NISL Official Web Portal](https://nisl.vercel.app)** brings together publications and gazette search for the National Institute of Science & Letters.
- **[BIPSS](https://debsayan.vercel.app/project/4)** is an Android app for receiving and filtering biomedical sensor data over Bluetooth Low Energy.

</details>

### Engineering notes

- [How I kept a browser LaTeX pipeline under 120 ms](https://debsayan.vercel.app/blog/lemmata-reactive-tex-ast)
- [Simulating 10,000 Monte Carlo paths in the browser](https://debsayan.vercel.app/blog/arthadvisor-monte-carlo-risk)
- [Tracing a hand gesture from camera to screen in 32 ms](https://debsayan.vercel.app/blog/mediapipe-gesture-pipeline-32ms)

---

<details>
<summary>Run the portfolio locally</summary>

This repository powers [debsayan.vercel.app](https://debsayan.vercel.app/). It uses Next.js, React, and TypeScript.

```sh
git clone https://github.com/helloSayanDeb/helloSayanDeb.git
cd helloSayanDeb
npm ci
npm run dev -- -p 9000
```

Open [localhost:9000](http://localhost:9000). Project data lives in [projects.ts](src/data/projects.ts), and [profile.ts](src/data/profile.ts) holds skills and contact links.

Run `npm run lint` and `npm run build` to check changes.

</details>

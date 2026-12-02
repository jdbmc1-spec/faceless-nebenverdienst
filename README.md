# Faceless Nebenverdienst

TikTok-Faceless-Kanal: Nebenverdienst-Geschichten als Comic (deutsch, Euro, mit Deutschland-Check und Urteil-Stempel).

## Kanal
**Goldgrube oder Flop** – Bio: „Kim prüft Nebenjobs aus aller Welt. Klappt das auch in Deutschland? 🇩🇪“ – Profilbild und Details in `kanal/`.

## Inhalt
- `kanal/` – Kanalname, Bio, Profilbild (`profilbild.png`) und Analyse des Vorbild-Profils
- `skill/` – Regelwerk (`SKILL.md`), Feedback-Log, Referenz-Analyse, Zeichen-Bausteine (`lib/`), Skripte (`scripts/`: build, stimme, transkript, sounds) und Sound-Katalog (`sounds/`)
- `videos/pool/` – Pool-Video: `video.mjs`, Stimme + Wortzeiten, HyperFrames-Projekt, alle Fassungen (aktuell: `pool-v4-sounds.mp4`)
- `videos/muelltonne/` – Mülltonnen-Video (fertig): `muelltonne-ton.mp4`
- `videos/probe/`, `videos/figur-vorschau/` – Stil- und Figurenproben

## Ablauf (Fassung mit Ton)
1. `node skill/scripts/stimme.mjs <video>` – ElevenLabs-Stimme (nur einmal)
2. `node skill/scripts/transkript.mjs <video>` – Wortzeiten
3. `node skill/scripts/build.mjs <video>` – HyperFrames-Projekt bauen
4. 5 Standbilder prüfen (`npx hyperframes snapshot`)
5. `npx hyperframes render`

Der ElevenLabs-Schlüssel wird nur aus der Umgebungsvariable `ELEVENLABS_API_KEY` gelesen und liegt nicht im Repo.

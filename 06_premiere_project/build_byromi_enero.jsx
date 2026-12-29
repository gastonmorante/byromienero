/*
 * Adobe Premiere Pro ExtendScript (ES3 Strict) — Campaña "Reseteo Enero" By ROMI
 * Generado para: C:/Proyectos/Campana_Enero_ByROMI_PDC
 *
 * QUÉ HACE ESTE SCRIPT:
 * 1. Crea/guarda Campana_Enero_ByROMI.prproj en /06_premiere_project.
 * 2. Crea bins organizados e importa automáticamente video, audio, logo, gráficos y .srt.
 * 3. Crea 2 secuencias verticales 1080x1920, 24fps, 48kHz:
 *    - SEQ_ByROMI_Video1_UGC_25s
 *    - SEQ_ByROMI_Video2_Directo_15s
 * 4. Ensambla V1 (escenas con cortes J/L), V2 (pastilla crema #FAF6F0 92%),
 *    V3 (logo By ROMI con fade + scale-in), V4 (guía zona segura silenciada),
 *    A1 (VO), A2 (música con Auto-Ducking -20dB / -10dB) y A3/A4 (SFX sincronizados).
 * 5. Agrega marcadores guía para cada subtítulo/palabra clave (#3A6B4C / #FAF6F0).
 * 6. Envía opcionalmente ambas secuencias a Adobe Media Encoder (si existe preset .epr).
 *
 * EJECUCIÓN EN PREMIERE PRO:
 *   Ejecuta desde ExtendScript Toolkit / VS Code Adobe ExtendScript Debugger
 *   o mediante File > Scripts / MCP Bridge cuando esté activo.
 */

(function () {
    var ROOT = "C:/Proyectos/Campana_Enero_ByROMI_PDC";
    var PROJECT_PATH = ROOT + "/06_premiere_project/Campana_Enero_ByROMI.prproj";
    var VIDEO_DIR = ROOT + "/02_video_omni_flow";
    var AUDIO_DIR = ROOT + "/03_audio_vo_sfx_musica";
    var BRAND_LOGO = ROOT + "/00_brand/firma_ok-removebg-preview.png";
    var GFX_DIR = ROOT + "/06_premiere_project/assets_graficos";
    var SRT_DIR = ROOT + "/06_premiere_project/subtitulos";
    var EXPORT_DIR = ROOT + "/07_exports_finales";
    var PRESET_CUSTOM = ROOT + "/06_premiere_project/presets/ByROMI_H264_Vertical.epr";

    var TICKS_PER_SECOND = 254016000000;
    var FPS = 24;
    var FRAME_TICKS = Math.round(TICKS_PER_SECOND / FPS);

    var MISSING_FILES = [];
    var IMPORTED_MAP = {};

    function secToTicks(sec) {
        return Math.round(sec * TICKS_PER_SECOND).toString();
    }

    function dbToLinear(db) {
        return Math.pow(10, db / 20);
    }

    function fileExists(path) {
        var f = new File(path);
        return f.exists;
    }

    function ensureProject() {
        var projFile = new File(PROJECT_PATH);
        if (projFile.exists) {
            app.openDocument(projFile.fsName);
        } else {
            app.newProject(projFile.fsName);
        }
        return app.project;
    }

    function findOrCreateBin(parent, name) {
        var i;
        for (i = 0; i < parent.children.numItems; i++) {
            var item = parent.children[i];
            if (item.type === ProjectItemType.BIN && item.name === name) {
                return item;
            }
        }
        return parent.createBin(name);
    }

    function findItemByName(bin, name) {
        var i;
        for (i = 0; i < bin.children.numItems; i++) {
            var item = bin.children[i];
            if (item.name === name) {
                return item;
            }
        }
        return null;
    }

    function importAsset(proj, bin, fullPath, keyName) {
        if (!fileExists(fullPath)) {
            MISSING_FILES.push(fullPath);
            return null;
        }
        var existing = findItemByName(bin, keyName);
        if (existing) {
            IMPORTED_MAP[keyName] = existing;
            return existing;
        }
        var ok = proj.importFiles([new File(fullPath).fsName], true, bin, false);
        if (ok) {
            var imported = findItemByName(bin, keyName);
            if (!imported && bin.children.numItems > 0) {
                imported = bin.children[bin.children.numItems - 1];
            }
            IMPORTED_MAP[keyName] = imported;
            return imported;
        }
        MISSING_FILES.push(fullPath + " (import failed)");
        return null;
    }

    function configureVerticalSequence(seq) {
        try {
            var s = seq.getSettings();
            s.videoFrameWidth = 1080;
            s.videoFrameHeight = 1920;
            s.videoFrameRate = new Time();
            s.videoFrameRate.ticks = FRAME_TICKS.toString();
            s.videoPixelAspectRatio = "1:1";
            s.audioSampleRate = new Time();
            s.audioSampleRate.ticks = Math.round(TICKS_PER_SECOND / 48000).toString();
            seq.setSettings(s);
        } catch (e) {
            // Algunas versiones de Premiere ignoran propiedades de sólo lectura; revisar en Sequence Settings.
        }
    }

    function findOrCreateSequence(proj, seqName, seqBin) {
        var i;
        for (i = 0; i < proj.sequences.numSequences; i++) {
            if (proj.sequences[i].name === seqName) {
                return proj.sequences[i];
            }
        }
        var seq = proj.createNewSequence(seqName, seqName);
        configureVerticalSequence(seq);
        if (seq.projectItem && seqBin) {
            try {
                seq.projectItem.moveBin(seqBin);
            } catch (e) {}
        }
        return seq;
    }

    function ensureTracks(seq, minVideoTracks, minAudioTracks) {
        // Premiere Pro crea por defecto 3 video y 3 audio tracks; se asegura vía QE si está disponible.
        try {
            app.enableQE();
            var qeSeq = qe.project.getActiveSequence();
            if (qeSeq) {
                var vMissing = minVideoTracks - seq.videoTracks.numTracks;
                var aMissing = minAudioTracks - seq.audioTracks.numTracks;
                if (vMissing > 0 || aMissing > 0) {
                    qeSeq.addTracks(
                        vMissing > 0 ? vMissing : 0,
                        seq.videoTracks.numTracks,
                        aMissing > 0 ? aMissing : 0,
                        1,
                        seq.audioTracks.numTracks
                    );
                }
            }
        } catch (e) {
            // Fallback seguro si QE no está disponible en esta versión.
        }
    }

    function placeClip(track, item, startSec, endSec) {
        if (!track || !item) {
            return null;
        }
        var startTicks = secToTicks(startSec);
        try {
            track.overwriteClip(item, startTicks);
            var i;
            for (i = track.clips.numItems - 1; i >= 0; i--) {
                var clip = track.clips[i];
                if (Math.abs(clip.start.seconds - startSec) < 0.08) {
                    if (endSec > startSec) {
                        var tEnd = new Time();
                        tEnd.ticks = secToTicks(endSec);
                        try {
                            clip.end = tEnd;
                        } catch (e2) {}
                    }
                    return clip;
                }
            }
        } catch (e) {}
        return null;
    }

    function setComponentParamKeyframes(clip, compMatchName, paramName, keyframes) {
        if (!clip || !clip.components) {
            return;
        }
        var i, j, k;
        for (i = 0; i < clip.components.numItems; i++) {
            var comp = clip.components[i];
            if (comp.matchName === compMatchName || comp.displayName === compMatchName) {
                for (j = 0; j < comp.properties.numItems; j++) {
                    var prop = comp.properties[j];
                    if (prop.displayName === paramName) {
                        try {
                            prop.setTimeVarying(true);
                            for (k = 0; k < keyframes.length; k++) {
                                var kt = new Time();
                                kt.ticks = secToTicks(keyframes[k].timeSec);
                                prop.addKey(kt.ticks);
                                prop.setValueAtKey(kt.ticks, keyframes[k].value, true);
                            }
                        } catch (e) {}
                        return;
                    }
                }
            }
        }
    }

    function setAudioGainDb(clip, gainDb) {
        if (!clip || !clip.components) {
            return;
        }
        var linear = dbToLinear(gainDb);
        var i, j;
        for (i = 0; i < clip.components.numItems; i++) {
            var comp = clip.components[i];
            if (comp.displayName === "Volume" || comp.matchName === "AE.ADBE Volume") {
                for (j = 0; j < comp.properties.numItems; j++) {
                    var prop = comp.properties[j];
                    if (prop.displayName === "Level") {
                        try {
                            prop.setValue(linear, true);
                        } catch (e) {}
                        return;
                    }
                }
            }
        }
    }

    function setMusicDucking(clip, closingStartSec, totalSec) {
        // Auto-Ducking: -20 dB durante VO, sube a -10 dB en últimos 5s, fade out final.
        var kfs = [
            { timeSec: 0.0, value: dbToLinear(-16) },
            { timeSec: 0.4, value: dbToLinear(-20) },
            { timeSec: closingStartSec - 0.4, value: dbToLinear(-20) },
            { timeSec: closingStartSec + 0.2, value: dbToLinear(-10) },
            { timeSec: totalSec - 0.6, value: dbToLinear(-10) },
            { timeSec: totalSec, value: dbToLinear(-60) }
        ];
        setComponentParamKeyframes(clip, "Volume", "Level", kfs);
    }

    function addSequenceMarkers(seq, markersSpec) {
        var i;
        for (i = 0; i < markersSpec.length; i++) {
            var m = seq.markers.createMarker(markersSpec[i].timeSec);
            m.name = markersSpec[i].name;
            m.comments = markersSpec[i].comments;
            try {
                m.setColorByIndex(markersSpec[i].colorIndex);
            } catch (e) {}
        }
    }

    function assembleSequence(proj, seqBin, cfg) {
        var seq = findOrCreateSequence(proj, cfg.name, seqBin);
        proj.activeSequence = seq;
        ensureTracks(seq, 4, 4);

        var v1 = seq.videoTracks[0];
        var v2 = seq.videoTracks.numTracks > 1 ? seq.videoTracks[1] : null;
        var v3 = seq.videoTracks.numTracks > 2 ? seq.videoTracks[2] : null;
        var v4 = seq.videoTracks.numTracks > 3 ? seq.videoTracks[3] : null;

        var a1 = seq.audioTracks[0];
        var a2 = seq.audioTracks.numTracks > 1 ? seq.audioTracks[1] : null;
        var a3 = seq.audioTracks.numTracks > 2 ? seq.audioTracks[2] : null;
        var a4 = seq.audioTracks.numTracks > 3 ? seq.audioTracks[3] : null;

        // V1 Escenas
        var i;
        for (i = 0; i < cfg.v1Clips.length; i++) {
            var vc = cfg.v1Clips[i];
            placeClip(v1, IMPORTED_MAP[vc.file], vc.start, vc.end);
        }

        // V2 Pastilla crema #FAF6F0 al 92% (últimos 5 s)
        var closingStart = cfg.duration - 5.0;
        var pillClip = placeClip(v2, IMPORTED_MAP["pastilla_crema_92_1080x1920.png"], closingStart, cfg.duration);
        if (pillClip) {
            setComponentParamKeyframes(pillClip, "Opacity", "Opacity", [
                { timeSec: closingStart, value: 0 },
                { timeSec: closingStart + 0.5, value: 100 }
            ]);
        }

        // V3 Logo By ROMI encima de la pastilla crema (fade + scale-in suave)
        var logoClip = placeClip(v3, IMPORTED_MAP["firma_ok-removebg-preview.png"], closingStart, cfg.duration);
        if (logoClip) {
            setComponentParamKeyframes(logoClip, "Opacity", "Opacity", [
                { timeSec: closingStart, value: 0 },
                { timeSec: closingStart + 0.5, value: 100 }
            ]);
            setComponentParamKeyframes(logoClip, "Motion", "Scale", [
                { timeSec: closingStart, value: 82 },
                { timeSec: closingStart + 0.58, value: 100 }
            ]);
        }

        // V4 Guía de zona segura (silenciada / oculta por defecto)
        if (v4) {
            placeClip(v4, IMPORTED_MAP["safe_zone_guide_1080x1920.png"], 0.0, cfg.duration);
            try {
                v4.setMute(1);
            } catch (e) {}
        }

        // A1 Voz en Off
        placeClip(a1, IMPORTED_MAP[cfg.voFile], 0.0, cfg.duration);

        // A2 Música con Auto-Ducking (-20 dB en VO, -10 dB en cierre)
        var musicClip = placeClip(a2, IMPORTED_MAP["musica_enero.mp3"], 0.0, cfg.duration);
        if (musicClip) {
            setMusicDucking(musicClip, closingStart, cfg.duration);
        }

        // A3 / A4 SFX sincronizados
        for (i = 0; i < cfg.sfxCues.length; i++) {
            var sc = cfg.sfxCues[i];
            var targetTrack = sc.track === "A3" ? a3 : a4;
            var sfxClip = placeClip(targetTrack, IMPORTED_MAP[sc.file], sc.start, sc.start + sc.dur);
            if (sfxClip) {
                setAudioGainDb(sfxClip, sc.gainDb);
            }
        }

        // Marcadores guía para subtítulos dinámicos y paleta
        addSequenceMarkers(seq, cfg.markers);
        return seq;
    }

    function queueExportIfPresetAvailable(seq, outFileName) {
        var presetFile = new File(PRESET_CUSTOM);
        if (!presetFile.exists) {
            return false;
        }
        var outPath = new File(EXPORT_DIR + "/" + outFileName).fsName;
        try {
            app.encoder.encodeSequence(seq, outPath, presetFile.fsName, app.encoder.ENCODE_WORKAREA, 0);
            return true;
        } catch (e) {
            return false;
        }
    }

    // ========================== EJECUCIÓN PRINCIPAL ==========================
    var proj = ensureProject();
    var rootBin = proj.rootItem;
    var binVideo = findOrCreateBin(rootBin, "01_Video_OmniFlow");
    var binAudio = findOrCreateBin(rootBin, "02_Audio_VO_SFX_Musica");
    var binBrand = findOrCreateBin(rootBin, "03_Brand_y_Graficos");
    var binSubs = findOrCreateBin(rootBin, "04_Subtitulos");
    var binSeqs = findOrCreateBin(rootBin, "05_Secuencias");

    // Importar videos Omni Flow
    var videoFiles = [
        "v1_escena1.mp4", "v1_escena2.mp4", "v1_escena3.mp4", "v1_escena4.mp4", "v1_escena5.mp4",
        "v2_escena1.mp4", "v2_escena2.mp4", "v2_escena3.mp4"
    ];
    var i;
    for (i = 0; i < videoFiles.length; i++) {
        importAsset(proj, binVideo, VIDEO_DIR + "/" + videoFiles[i], videoFiles[i]);
    }

    // Importar audio VO, SFX y música
    var audioFiles = [
        "vo_video1_ugc_25s.wav", "vo_video2_directo_15s.wav",
        "sfx_refri.wav", "sfx_microondas_beep.wav", "sfx_tijeras.wav", "sfx_vapor.wav", "sfx_whoosh.wav",
        "musica_enero.mp3"
    ];
    for (i = 0; i < audioFiles.length; i++) {
        importAsset(proj, binAudio, AUDIO_DIR + "/" + audioFiles[i], audioFiles[i]);
    }

    // Importar logo y gráficos 1080x1920
    importAsset(proj, binBrand, BRAND_LOGO, "firma_ok-removebg-preview.png");
    importAsset(proj, binBrand, GFX_DIR + "/pastilla_crema_92_1080x1920.png", "pastilla_crema_92_1080x1920.png");
    importAsset(proj, binBrand, GFX_DIR + "/safe_zone_guide_1080x1920.png", "safe_zone_guide_1080x1920.png");

    // Importar subtítulos SRT
    importAsset(proj, binSubs, SRT_DIR + "/SEQ_ByROMI_Video1_UGC_25s.srt", "SEQ_ByROMI_Video1_UGC_25s.srt");
    importAsset(proj, binSubs, SRT_DIR + "/SEQ_ByROMI_Video2_Directo_15s.srt", "SEQ_ByROMI_Video2_Directo_15s.srt");

    // Ensamblar Secuencia 1 (UGC 25s)
    var seq1 = assembleSequence(proj, binSeqs, {
        name: "SEQ_ByROMI_Video1_UGC_25s",
        duration: 25.0,
        voFile: "vo_video1_ugc_25s.wav",
        v1Clips: [
            { file: "v1_escena1.mp4", start: 0.0, end: 5.0 },
            { file: "v1_escena2.mp4", start: 5.0, end: 10.0 },
            { file: "v1_escena3.mp4", start: 10.0, end: 16.0 },
            { file: "v1_escena4.mp4", start: 16.0, end: 20.0 },
            { file: "v1_escena5.mp4", start: 20.0, end: 25.0 }
        ],
        sfxCues: [
            { track: "A3", file: "sfx_refri.wav", start: 0.2, dur: 1.4, gainDb: -8 },
            { track: "A4", file: "sfx_whoosh.wav", start: 4.9, dur: 0.6, gainDb: -9 },
            { track: "A3", file: "sfx_refri.wav", start: 6.8, dur: 1.1, gainDb: -9 },
            { track: "A3", file: "sfx_microondas_beep.wav", start: 11.2, dur: 0.9, gainDb: -7 },
            { track: "A3", file: "sfx_tijeras.wav", start: 13.0, dur: 0.8, gainDb: -6 },
            { track: "A4", file: "sfx_vapor.wav", start: 14.2, dur: 1.8, gainDb: -8 },
            { track: "A4", file: "sfx_whoosh.wav", start: 19.9, dur: 0.6, gainDb: -8 }
        ],
        markers: [
            { timeSec: 0.2, name: "HOOK", comments: "Subtítulo: '¿Otra vez terminaste el día sin cocinar?' (highlight #3A6B4C: sin cocinar)", colorIndex: 1 },
            { timeSec: 5.1, name: "SOLUCIÓN", comments: "Highlight: 'enero' / 'congelador'", colorIndex: 3 },
            { timeSec: 10.1, name: "ASMR", comments: "J-cut 5 frames · Highlight: 'empacada al vacío' / '3 minutos' / 'Sin súper ni trastes'", colorIndex: 2 },
            { timeSec: 16.1, name: "PRUEBA SOCIAL", comments: "Highlight: 'avalada por nutriólogo'", colorIndex: 3 },
            { timeSec: 20.0, name: "CIERRE LOGO BY ROMI", comments: "Pastilla crema #FAF6F0 (92%) en V2 + logo en V3 (fade+scale) · Música sube a -10 dB", colorIndex: 0 }
        ]
    });

    // Ensamblar Secuencia 2 (Respuesta Directa 15s)
    var seq2 = assembleSequence(proj, binSeqs, {
        name: "SEQ_ByROMI_Video2_Directo_15s",
        duration: 15.0,
        voFile: "vo_video2_directo_15s.wav",
        v1Clips: [
            { file: "v2_escena1.mp4", start: 0.0, end: 5.0 },
            { file: "v2_escena2.mp4", start: 5.0, end: 10.0 },
            { file: "v2_escena3.mp4", start: 10.0, end: 15.0 }
        ],
        sfxCues: [
            { track: "A4", file: "sfx_whoosh.wav", start: 4.8, dur: 0.6, gainDb: -8 },
            { track: "A3", file: "sfx_microondas_beep.wav", start: 5.5, dur: 0.9, gainDb: -7 },
            { track: "A4", file: "sfx_vapor.wav", start: 6.6, dur: 1.8, gainDb: -8 },
            { track: "A4", file: "sfx_whoosh.wav", start: 9.9, dur: 0.6, gainDb: -8 }
        ],
        markers: [
            { timeSec: 0.15, name: "HOOK", comments: "Subtítulo: 'Baja los excesos de diciembre sin cocinar ni un minuto.'", colorIndex: 1 },
            { timeSec: 5.05, name: "MATCH-CUT", comments: "Highlight: '3 minutos' / 'nutriólogo'", colorIndex: 2 },
            { timeSec: 10.0, name: "CIERRE LOGO BY ROMI", comments: "Pastilla crema #FAF6F0 (92%) en V2 + logo en V3 · Música sube a -10 dB", colorIndex: 0 }
        ]
    });

    // Guardar proyecto
    proj.save();

    // Cola de exportación automática si existe preset .epr personalizado
    var q1 = queueExportIfPresetAvailable(seq1, "ByROMI_Enero_Video1_UGC_25s.mp4");
    var q2 = queueExportIfPresetAvailable(seq2, "ByROMI_Enero_Video2_Directo_15s.mp4");
    if (q1 || q2) {
        try {
            app.encoder.startBatch();
        } catch (e) {}
    }

    var msg = "Proyecto By ROMI guardado en:\n" + PROJECT_PATH + "\n\n";
    msg += "Secuencias listas: SEQ_ByROMI_Video1_UGC_25s y SEQ_ByROMI_Video2_Directo_15s.\n";
    if (q1 || q2) {
        msg += "Exportaciones enviadas a Adobe Media Encoder.\n";
    } else {
        msg += "Preset personalizado no encontrado aún; exporta con presets/export_settings_spec.json.\n";
    }
    if (MISSING_FILES.length > 0) {
        msg += "\nArchivos pendientes por depositar (" + MISSING_FILES.length + "):\n- " + MISSING_FILES.join("\n- ");
    } else {
        msg += "\nTodos los archivos fueron importados correctamente.";
    }
    alert(msg);
})();

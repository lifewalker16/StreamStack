import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";

function VideoPlayer({ playlist, preview }) {

    const videoRef = useRef(null);
    const timelineRef = useRef(null);
    const hlsRef = useRef(null);

    const [metadata, setMetadata] = useState({});
    const [duration, setDuration] = useState(0);
    const [progress, setProgress] = useState(0);

    const [thumbnail, setThumbnail] = useState(null);

    const [levels, setLevels] = useState([]);
    const [selectedQuality, setSelectedQuality] = useState(-1);
    const [currentQuality, setCurrentQuality] = useState("Auto");

    const INTERVAL = 1;

    // -----------------------
    // Load Metadata
    // -----------------------

    useEffect(() => {

        fetch(preview.metadata)
            .then(res => res.json())
            .then(data => {

                setMetadata(data);

                console.log("Metadata Loaded");

            })
            .catch(console.error);

    }, [preview]);

    // -----------------------
    // Load Video
    // -----------------------

    useEffect(() => {

        const video = videoRef.current;

        if (Hls.isSupported()) {

            const hls = new Hls();

            hlsRef.current = hls;

            hls.loadSource(playlist);

            hls.attachMedia(video);

            hls.on(Hls.Events.MANIFEST_PARSED, () => {

                console.log("Video Loaded");

                const qualities = hls.levels
                    .map((level, index) => ({
                        index,
                        height: level.height,
                        label: `${Math.round(level.height / 10) * 10}p`
                    }))
                    .sort((a, b) => a.height - b.height);

                setLevels(qualities);

            });

            hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {

                const level = hls.levels[data.level];

                if (level) {

                    setCurrentQuality(`${level.height}p`);

                }

            });

            return () => {

                hls.destroy();

                hlsRef.current = null;

            };

        }

        else if (video.canPlayType("application/vnd.apple.mpegurl")) {

            video.src = playlist;

        }

    }, [playlist]);

    // -----------------------
    // Duration
    // -----------------------

    useEffect(() => {

        const video = videoRef.current;

        const loaded = () => {

            setDuration(video.duration);

        };

        const update = () => {

            setProgress(video.currentTime);

        };

        video.addEventListener("loadedmetadata", loaded);

        video.addEventListener("timeupdate", update);

        return () => {

            video.removeEventListener("loadedmetadata", loaded);

            video.removeEventListener("timeupdate", update);

        };

    }, []);

    // -----------------------
    // Hover Timeline
    // -----------------------

    const handleMouseMove = (e) => {

        if (!duration) return;

        if (Object.keys(metadata).length === 0) return;

        const rect = timelineRef.current.getBoundingClientRect();

        const x = e.clientX - rect.left;

        const percent = x / rect.width;

        const second = percent * duration;

        const nearest =
            Math.floor(second / INTERVAL) * INTERVAL;

        const thumb = metadata[nearest];

        if (!thumb) return;

        setThumbnail({

            ...thumb,

            left: x

        });

    };

    // -----------------------
    // Seek
    // -----------------------

    const handleClick = (e) => {

        const rect = timelineRef.current.getBoundingClientRect();

        const x = e.clientX - rect.left;

        const percent = x / rect.width;

        videoRef.current.currentTime = percent * duration;

    };

    // -----------------------
    // Quality
    // -----------------------

    const changeQuality = (level) => {

        if (!hlsRef.current) return;

        if (level === -1) {

            // Auto Mode

            hlsRef.current.currentLevel = -1;
            hlsRef.current.loadLevel = -1;
            hlsRef.current.nextLevel = -1;

            setCurrentQuality("Auto");

        } else {

            // Manual Quality

            hlsRef.current.loadLevel = level;

            const quality = levels.find(q => q.index === level);

            if (quality) {

                setCurrentQuality(quality.label);

            }

        }

        setSelectedQuality(level);

    };

    return (

        <div
            style={{
                width: 900,
                position: "relative"
            }}
        >

            <video

                ref={videoRef}

                width="900"

                controls

            />

            <div

                style={{

                    display: "flex",

                    justifyContent: "space-between",

                    alignItems: "center",

                    marginTop: 10

                }}

            >

                <div>

                    Current :

                    {

                        selectedQuality === -1

                            ? ` Auto (${currentQuality})`

                            : ` ${currentQuality}`

                    }

                </div>

                <select

                    disabled={!levels.length}

                    value={selectedQuality}

                    onChange={(e) =>

                        changeQuality(Number(e.target.value))

                    }

                >

                    <option value={-1}>

                        Auto

                    </option>

                    {

                        levels.map(level => (

                            <option

                                key={level.index}

                                value={level.index}

                            >

                                {level.label}

                            </option>

                        ))

                    }

                </select>

            </div>

            {/* Timeline */}

            <div

                ref={timelineRef}

                onMouseMove={handleMouseMove}

                onMouseLeave={() => setThumbnail(null)}

                onClick={handleClick}

                style={{

                    width: "100%",

                    height: 8,

                    background: "#444",

                    marginTop: 15,

                    position: "relative",

                    cursor: "pointer"

                }}

            >

                <div

                    style={{

                        width:

                            duration

                                ? `${(progress / duration) * 100}%`

                                : "0%",

                        background: "red",

                        height: "100%"

                    }}

                />

            </div>

            {/* Thumbnail */}

            {

                thumbnail && (

                    <div

                        style={{

                            position: "absolute",

                            left:

                                thumbnail.left -

                                thumbnail.width / 2,

                            bottom: 35,

                            width: thumbnail.width,

                            height: thumbnail.height,

                            backgroundImage:

                                `url(${preview.spriteFolder}${thumbnail.sprite})`,

                            backgroundPosition:

                                `-${thumbnail.x}px -${thumbnail.y}px`,

                            backgroundRepeat: "no-repeat",

                            border: "2px solid white",

                            borderRadius: 5,

                            pointerEvents: "none"

                        }}

                    />

                )

            }

        </div>

    );

}

export default VideoPlayer;
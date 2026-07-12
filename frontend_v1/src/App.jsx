import { useEffect, useState } from "react";
import VideoPlayer from "./components/VideoPlayer";

function App() {

    const [video, setVideo] = useState(null);

    useEffect(() => {

        fetch("https://balmy-murky-kissable.ngrok-free.dev/api/video/movie1")
            .then(res => res.json())
            .then(data => {

                console.log(data);

                setVideo(data);

            });

    }, []);

    return (

        <div style={{ padding: 30 }}>

            <h1>{video?.title}</h1>

            {
                video &&
                <VideoPlayer playlist={video.playlist}  preview={video.preview} />
            }

        </div>

    );
}

export default App;
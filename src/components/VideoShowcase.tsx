import { useRef, useEffect, useState } from "react";
import { Play, Pause } from "lucide-react";
import video1 from "@/assets/video-craftsmanship-1.mp4";
import video2 from "@/assets/video-craftsmanship-2.mp4";
import video3 from "@/assets/video-craftsmanship-3.mp4";

const videos = [
  {
    src: video1,
    title: "Precision Upholstery",
    description: "Hand-finishing bespoke soft furnishings with meticulous detail",
  },
  {
    src: video2,
    title: "Workshop Craftsmanship",
    description: "Inside the Capricorn Drapery workshop — where tradition meets precision",
  },
  {
    src: video3,
    title: "Fabric & Finishing",
    description: "Expert fabric selection and finishing for luxury interiors",
  },
];

const VideoCard = ({
  video,
  index,
}: {
  video: (typeof videos)[0];
  index: number;
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          videoRef.current?.play().catch(() => {});
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.3 }
    );

    if (videoRef.current) {
      observer.observe(videoRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const isFeature = index === 1;

  return (
    <div
      className={`relative overflow-hidden group animate-fade-up ${
        isFeature ? "md:col-span-2 md:row-span-2" : ""
      }`}
      style={{ animationDelay: `${0.1 + index * 0.1}s` }}
    >
      <div
        className={`relative overflow-hidden ${
          isFeature ? "aspect-[16/10]" : "aspect-[4/3]"
        }`}
      >
        <video
          ref={videoRef}
          src={video.src}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={`${video.title}: ${video.description}`}
          className="w-full h-full object-cover transition-transform duration-[800ms] group-hover:scale-105"
        />

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-500" />

        {/* Gold border accent on hover */}
        <div className="absolute inset-0 border border-primary/0 group-hover:border-primary/30 transition-all duration-500 m-3" />

        {/* Play/Pause toggle */}
        <button
          onClick={togglePlay}
          className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-black/40 backdrop-blur-sm border border-white/20 text-white/70 hover:text-white hover:border-primary/40 transition-all duration-300 rounded-full opacity-0 group-hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label={isPlaying ? `Pause ${video.title} video` : `Play ${video.title} video`}
        >
          {isPlaying ? (
            <Pause size={14} strokeWidth={1.5} />
          ) : (
            <Play size={14} strokeWidth={1.5} className="ml-0.5" />
          )}
        </button>

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <div className="gold-line w-8 mb-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <h3 className="font-display text-lg md:text-xl font-semibold text-white mb-2 tracking-wide">
            {video.title}
          </h3>
          <p className="text-sm text-white/70 font-light leading-relaxed opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500 max-w-md">
            {video.description}
          </p>
        </div>

        {/* Playing indicator */}
        <div className="absolute top-4 left-4 flex items-center space-x-1.5 opacity-60" aria-hidden="true">
          {isPlaying && isVisible && (
            <>
              <div className="w-0.5 h-3 bg-primary/80 animate-pulse" style={{ animationDuration: "0.8s" }} />
              <div className="w-0.5 h-4 bg-primary/80 animate-pulse" style={{ animationDuration: "0.6s", animationDelay: "0.1s" }} />
              <div className="w-0.5 h-2.5 bg-primary/80 animate-pulse" style={{ animationDuration: "0.9s", animationDelay: "0.2s" }} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const VideoShowcase = () => {
  return (
    <section aria-labelledby="video-showcase-heading" className="py-28 bg-muted/20">
      <div className="container mx-auto px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-20">
          <p className="text-xs tracking-[0.4em] uppercase text-primary/80 mb-6 animate-fade-up">
            In Motion
          </p>
          <div
            className="gold-line w-12 mx-auto mb-8 animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          />
          <h2
            id="video-showcase-heading"
            className="font-display text-3xl md:text-5xl font-bold text-foreground animate-fade-up"
            style={{ animationDelay: "0.15s" }}
          >
            Craftsmanship
            <br />
            <span className="font-light italic text-foreground/80">
              Behind the Scenes
            </span>
          </h2>
          <p
            className="text-base text-muted-foreground max-w-lg mx-auto mt-6 animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            Watch the artistry and precision that goes into every piece we create
          </p>
        </div>

        {/* Video grid — centre video featured large */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-6xl mx-auto">
          <VideoCard video={videos[0]} index={0} />
          <VideoCard video={videos[1]} index={1} />
          <VideoCard video={videos[2]} index={2} />
        </div>
      </div>
    </section>
  );
};

export default VideoShowcase;

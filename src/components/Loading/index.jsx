export default function Loader({ fullScreen = true, size = "default" }) {
    const sizeClasses = {
        small: "w-8 h-8",
        default: "w-16 h-16",
        large: "w-24 h-24",
    };

    const loaderContent = (
        <div className="flex flex-col items-center justify-center gap-4">
            {/* Spinning Circle Loader */}
            <div className="relative">
                <div
                    className={`${sizeClasses[size]} border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin`}
                ></div>
                <div
                    className={`${sizeClasses[size]} border-4 border-transparent border-r-purple-600 rounded-full animate-spin absolute top-0 left-0`}
                    style={{ animationDirection: "reverse", animationDuration: "0.8s" }}
                ></div>
            </div>

            {/* Loading Text with Animation */}
            <div className="flex items-center gap-1">
                <span className="text-gray-700 font-semibold text-lg">Loading</span>
                <span className="flex gap-1">
                    <span className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></span>
                    <span
                        className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                    ></span>
                    <span
                        className="w-2 h-2 bg-pink-600 rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                    ></span>
                </span>
            </div>
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
                {loaderContent}
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center p-8">{loaderContent}</div>
    );
}

const ProjectSkeleton = () => {
    return (
        <div className="card-premium p-6 h-[280px] animate-pulse">
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
                <div className="h-6 bg-slate-700/50 rounded-lg w-2/3"></div>
                <div className="h-6 bg-slate-700/50 rounded-full w-20"></div>
            </div>

            {/* Description */}
            <div className="space-y-3 mb-6">
                <div className="h-4 bg-slate-700/50 rounded w-full"></div>
                <div className="h-4 bg-slate-700/50 rounded w-4/5"></div>
            </div>

            {/* Badges */}
            <div className="flex gap-2 mb-6">
                <div className="h-6 bg-slate-700/50 rounded-full w-24"></div>
                <div className="h-6 bg-slate-700/50 rounded-full w-20"></div>
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center mt-auto pt-4 border-t border-slate-700/50">
                <div className="h-4 bg-slate-700/50 rounded w-24"></div>
                <div className="h-4 bg-slate-700/50 rounded w-16"></div>
            </div>
        </div>
    );
};

export default ProjectSkeleton;

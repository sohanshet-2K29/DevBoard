import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import api from "../../src/api.js";

export function Calender({ startdate, enddate }) {
    const [activity, setActivity] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hovered, setHovered] = useState(null);
    const getActivitydata = async () => {
        try {
            const { data } = await api.get("/api/actdata");

            if (data.success) {
                setActivity(data.data);
            } else {
                console.log(data.message);
            }
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getActivitydata();
    }, []);

    const formatDate = (date) => {
        const dateObj = new Date(date);
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };
    const streak  = useMemo(()=>{
    const today = new Date();
    today.setHours(0,0,0,0);
        const activedates = new Set(
        activity.filter((a)=>a.count_added+a.count_solved+a.count_updated >0)
        .map((a)=>a.date));

        const todayKey = formatDate(today);

        if(!activedates.has(todayKey)){
            today.setDate(today.getDate()-1);
        }

        let count =0;
        while(activedates.has(formatDate(today))){
            count++;
            today.setDate(today.getDate()-1);
        }
        return count;
   
    },[activity]);
   const monthlyGrids = useMemo(() => {
    const start = new Date(startdate);
    const end = new Date(enddate);

    start.setHours(12, 0, 0, 0);
    end.setHours(12, 0, 0, 0);

    const months = [];

    let current = new Date(
        start.getFullYear(),
        start.getMonth(),
        1
    );

    while (current <= end) {
        const year = current.getFullYear();
        const month = current.getMonth();

        const firstDate = new Date(year, month, 1);
        const lastDate = new Date(year, month + 1, 0);

        const monthStart = firstDate < start ? start : firstDate;
        const monthEnd = lastDate > end ? end : lastDate;

        const days = [];

        for (
            let date = new Date(monthStart);
            date <= monthEnd;
            date.setDate(date.getDate() + 1)
        ) {
            days.push(new Date(date));
        }

        months.push({
            name: firstDate.toLocaleString('en-US', {
                month: 'long'
            }),
            year,
            offset: monthStart.getDay(),
            days
        });

        current.setMonth(current.getMonth() + 1);
    }

    return months;
}, [startdate, enddate]);

    const activityMap = useMemo(() => {
        return new Map(activity.map(a => [a.date, a]));
    }, [activity]);

    const maxCount = activity.reduce((a, b) => {
        return Math.max(
            a,
           ( b.count_added||0) +( b.count_solved||0 )+ (b.count_updated||0)
        );
    }, 0);

    const totalActivities = activity.reduce((sum, a) => {
        return sum + (a.count_added||0) + (a.count_solved||0) + (a.count_updated||0);
    }, 0);

   const colorCodes = [
    "#f3e8ff", // 0 
    "#e9d5ff", // 1–5
    "#d8b4fe", // 6–15
    "#c084fc", // 16–30
    "#7e22ce"  // 31+
];

    const getColor = (count) => {
     if (count <= 0) return colorCodes[0];
    if (count <= 5) return colorCodes[1];
    if (count <= 15) return colorCodes[2];
    if (count <= 30) return colorCodes[3];

    return colorCodes[4];
    };



    const showTooltip = (event, details) => {
        const rect = event.currentTarget.getBoundingClientRect();

        setHovered({
            ...details,
            x: rect.left + rect.width / 2,
            y: rect.top,
            bottom: rect.bottom
        });
    };

    const updateTooltipPosition = (event) => {
        if (!hovered) return;

        const rect = event.currentTarget.getBoundingClientRect();

        setHovered(prev => ({
            ...prev,
            x: rect.left + rect.width / 2,
            y: rect.top,
            bottom: rect.bottom
        }));
    };

    return (
        <div
            className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            onMouseLeave={() => setHovered(null)}
        >
            <div className="relative z-10 mb-7 flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h2 className="text-xl font-semibold tracking-tight text-slate-800">
                        Activity Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Your daily progress and consistency
                    </p>
                </div>

                <div className="rounded-xl border border-purple-100 bg-purple-50 gap-10 px-4 py-2">
                    <div className="flex items-center justify-between gap-4">
                        <p className="text-xs text-slate-500">
                        Current Streak
                         </p>
                        <p className={` font-bold text-purple-700`}>
                        {streak}
                        </p>
                    <p className="text-xs text-slate-500">
                        Total Activities
                    </p>

                    <p className="text-xl font-bold text-purple-700">
                        {totalActivities}
                    </p>
                    </div>
                </div>

            </div>

            {loading ? (

                <div className="flex h-36 items-center justify-center">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-purple-200 border-t-purple-600" />
                </div>

            ) : (

            <div className="overflow-x-auto pb-3">
   <div className="flex min-w-max gap-2 text-xs font-medium text-slate-500">

        {monthlyGrids.map((month) => (

            <div key={`${month.name}-${month.year}`}>

                <h3 className="mb-3 pl-10 text-sm font-semibold text-slate-700">
                    {month.name} 
                </h3>

                

                <div className="grid grid-cols-7 gap-1">

                    {Array.from(
                        { length: month.offset },
                        (_, i) => (
                            <div key={`empty-${i}`} />
                        )
                    )}

                    {month.days.map((date) => {

                        const dateKey = formatDate(date);
                        const activityForDate = activityMap.get(dateKey);

                        const count_added = activityForDate?.count_added ?? 0;
                        const count_updated = activityForDate?.count_updated ?? 0;
                        const count_solved = activityForDate?.count_solved ?? 0;

                        const totalCount =
                            count_added + count_updated + count_solved;
                           
                        return (
                            <div
                                key={dateKey}
                                tabIndex={0}
                                aria-label={`${dateKey}: ${totalCount} activities`}
                                onMouseEnter={(e) => showTooltip(e, {
                                    dateKey,
                                    totalCount,
                                    count_added,
                                    count_updated,
                                    count_solved
                                })}
                                onMouseMove={updateTooltipPosition}
                                onFocus={(e) => showTooltip(e, {
                                    dateKey,
                                    totalCount,
                                    count_added,
                                    count_updated,
                                    count_solved
                                })}
                                onBlur={() => setHovered(null)}
                                className="relative z-0 h-3.5 w-3.5 cursor-pointer rounded-[3px] outline-none transition-all duration-200 hover:z-50 hover:scale-150 hover:ring-2 hover:ring-purple-400/50 focus:z-50 focus:scale-150 focus:ring-2 focus:ring-purple-400"
                                style={{
                                    backgroundColor: getColor(totalCount)
                                }}
                            />
                        );
                    })}

                </div>
            </div>
        ))}
    </div>
</div>

            )}
            
            {hovered && createPortal(
                <div
                    className="pointer-events-none fixed z-9999 w-52 rounded-xl border border-slate-200 bg-white p-4 text-left text-sm leading-5 text-slate-700 shadow-xl"
                    style={{
                        left: hovered.x,
                        top: hovered.y > 150 ? hovered.y - 12 : hovered.bottom + 12,
                        transform: hovered.y > 150
                            ? 'translate(-50%, -100%)'
                            : 'translate(-50%, 0)'
                    }}
                >

                    <p className="mb-2 font-semibold text-slate-800">
                        {hovered.dateKey}
                    </p>

                    <p className="mb-3 text-slate-500">
                        {hovered.totalCount} {hovered.totalCount === 1 ? 'activity' : 'activities'}
                    </p>

                    <div className="space-y-2 border-t border-slate-100 pt-2">

                        <div className="flex justify-between">
                            <span className="text-slate-500">Projects Added</span>
                            <span className="font-medium text-purple-700">
                                {hovered.count_added}
                            </span>
                        </div>

                        <div className="flex justify-between">
                            <span className="text-slate-500">Projects Updated</span>
                            <span className="font-medium text-purple-500">
                                {hovered.count_updated}
                            </span>
                        </div>

                        <div className="flex justify-between">
                            <span className="text-slate-500">DSA Solved</span>
                            <span className="font-medium text-green-600">
                                {hovered.count_solved}
                            </span>
                        </div>

                    </div>

                </div>,
                document.body
            )}
            
        </div>
    );
}



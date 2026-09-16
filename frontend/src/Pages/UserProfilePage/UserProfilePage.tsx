import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getUserProfile, getUserProfileWithID } from "../../network/lib/user";

export function ProfileCard({ profile, isOwner = false }) {
    const fullName = [profile.firstname, profile.lastname].filter(Boolean).join(" ") || "User";
    const image = profile.image?.includes("http")
        ? profile.image
        :  `http://127.0.0.1:3000/public/${profile.image}`;

    return (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="h-32 bg-gradient-to-r from-[#4A2D5C] via-[#8C4A73] to-[#D98BA0]" />
            <div className="px-6 pb-6">
                <div className="flex justify-between items-start">
                    <div className="-mt-12 relative">
                        <img
                            src={image}
                            alt={`${fullName}'s profile`}
                            className="w-24 h-24 rounded-full border-4 border-white object-cover bg-white"
                        />
                    </div>
                    {isOwner && <Link to="/settings" className="mt-4 px-4 py-1.5 border border-orange-200 text-orange-500 rounded font-semibold text-sm hover:bg-orange-50">Edit Profile</Link>}
                </div>
                <div className="flex flex-col items-center">
                    <h1 className="text-2xl font-bold text-gray-900">{fullName}</h1>

                    {(profile.gender || profile.number) && <p className="text-gray-600 mt-1 text-sm">{[profile.gender, profile.number].filter(Boolean).join(" · ")}</p>}

                    {profile.date && <div className="flex items-center gap-1 mt-2 text-gray-500 text-sm">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Born {new Date(profile.date).toLocaleDateString()}
                    </div>}

                    {profile.isComplete && <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#E6F9F0] text-[#13A36E] text-xs font-bold rounded-md">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                        </svg>
                        OPEN FOR OPPORTUNITIES
                    </div>}
                </div>
            </div>
        </div>
    )
}

export default function UserProfilePage() {
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const request = id ? getUserProfileWithID(id) : getUserProfile();
        request.then((response) => setProfile(response.data)).catch(() => setError(true));
    }, [id]);

    return (
        <div className="max-w-4xl mx-auto p-4 min-h-screen">
            {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">This profile could not be loaded.</p>}
            {!error && !profile && <div className="h-64 animate-pulse rounded-xl bg-gray-100" />}
            {profile && <ProfileCard profile={profile} isOwner={!id} />}
        </div>
    );
}

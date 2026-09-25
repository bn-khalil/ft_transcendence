// @ts-nocheck
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    Briefcase, GraduationCap, Mail, MapPin,
    Pencil, Phone, Plus, UserRound,
} from "lucide-react";
import {
    getEducations, getExperiences,
    getSkills,
    getUserProfile,
    getUserProfileWithID,
} from "../../network/lib/user.ts";

const buttonStyle = "border border-gray-200 p-1.5 text-orange-500 hover:bg-orange-50";
const inputStyle = "w-full border border-gray-200 p-3 text-sm outline-none focus:border-orange-400";

function Card({ title, add, onAction, children }) {
    return (
        <div className="border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
                <button type="button" onClick={onAction} className={buttonStyle}>
                    {add ? <Plus size={14} /> : <Pencil size={13} />}
                </button>
            </div>
            {children}
        </div>
    );
}

export default function UserProfilePage() {
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [experiences, setExperiences] = useState([]);
    const [educations, setEducations] = useState([]);
    const [skills, setSkills] = useState([]);
    const [dialog, setDialog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const owner = !id;

    async function loadPage() {
        try {
            setLoading(true);
            setError("");

            const userResponse = id
                ? await getUserProfileWithID({ id })
                : await getUserProfile();

            const user = userResponse.data;
            setProfile(user);

            const experriencesResponse = await getExperiences()
            const skillsResponse = await getSkills();
            const educationsResponse = await getEducations();

            setExperiences(experriencesResponse.data.filter((item) => item.user?.id === user.id))
            setSkills(skillsResponse.data.filter((item) => item.user?.id === user.id));
            setEducations(educationsResponse.data.filter((item) => item.user?.id === user.id));

        } catch (error) {
            setError("This profile could not be loaded.");
        } finally {
            setLoading(false);
        }
    }
    function openDialog(name)
    {
        setDialog(name);
    }
    function closeDialog()
    {
        setDialog(null);
    }

    useEffect(() => {
        loadPage();
    }, [id]);

    if (loading) {
        return <div className="m-6 h-64 animate-pulse bg-gray-100" />;
    }

    if (error) {
        return <p className="p-6 text-red-500">{error}</p>;
    }

    const image = profile.image.startsWith("http")
            ? profile.image
            : `http://127.0.0.1:3000/public/${profile.image}`;

    const fields = {
        skill: [
            ["name", "Skill"],
        ],

        education: [
            ["school", "School"],
            ["degree", "Degree"],
            ["from", "Start date", "date"],
            ["to", "End date", "date"],
        ],

        experience: [
            ["title", "Job title"],
            ["company", "Company"],
            ["contract", "Contract"],
            ["location", "Location"],
            ["from", "Start date", "date"],
            ["to", "End date", "date"],
        ],
    };

    return (
        <div className="min-h-screen bg-white p-4 sm:p-8">
            <div className="mx-auto grid max-w-[1210px] gap-5 lg:grid-cols-[2.1fr_1fr]">
                <div className="space-y-5">
                    <div className="overflow-hidden border border-gray-200 bg-white">
                        <div className="relative h-36 overflow-hidden bg-[#f9dce7]">
                            <div className="absolute left-[35%] h-full w-[23%] -skew-x-12 bg-[#cb8eaa]" />
                            <div className="absolute left-[52%] h-full w-[30%] -skew-x-12 bg-[#875093]" />
                            <div className="absolute left-[77%] h-full w-[30%] -skew-x-12 bg-[#43246f]" />
                            {owner && <Link to="/settings" className="absolute right-4 top-4 border border-white/40 p-1.5 text-white"><Pencil size={13} /></Link>}
                        </div>

                        <div className="p-6">
                            <div className="flex justify-between">
                                <div className="relative z-10 -mt-16 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-sky-500 text-white">
                                    {image ? <img src={image} alt={profile.firstname} className="h-full w-full object-cover" /> : <UserRound size={42} />}
                                </div>
                                {owner && <Link to="/settings" className="h-fit border border-orange-300 px-4 py-2 text-xs font-semibold text-orange-500">Edit Profile</Link>}
                            </div>

                            <div className="mt-3 space-y-2 sm:ml-28 sm:-mt-11">
                                <h1 className="text-xl font-bold">{profile.firstname} {profile.lastname}</h1>
                                <p className="text-sm text-gray-600">{profile.headline || "Add your professional title"}</p>
                                {profile.location && <p className="flex items-center gap-1 text-xs text-gray-400"><MapPin size={14} />{profile.location}</p>}
                                {profile.isComplete && <span className="inline-block bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-600">OPEN FOR OPPORTUNITIES</span>}
                            </div>
                        </div>
                    </div>

                    <Card title="About Me" onAction={() => openDialog("about")}>
                        <p className="text-sm leading-6 text-gray-600">{profile.about || "No information added yet."}</p>
                    </Card>

                    <Card title="Experiences" add onAction={()=>openDialog("experience")}>
                        {!experiences.length && <p className="text-sm text-gray-400">No experience added yet.</p>}
                        {experiences.map((item) => (
                            <div key={item.id} className="flex gap-4">
                                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-500 text-white"><Briefcase size={19} /></span>
                                <div><h3 className="text-sm font-semibold">{item.title}</h3><p className="text-xs text-gray-500">{item.company}</p></div>
                            </div>
                        ))}
                    </Card>

                    <Card title="Educations" add onAction={() => openDialog("education")}>
                        {!educations.length && <p className="text-sm text-gray-400">No education added yet.</p>}
                        {educations.map((item) => (
                            <div key={item.id} className="mb-5 flex gap-4 last:mb-0">
                                <span className="flex h-12 w-12 items-center justify-center bg-[#8c2638] text-white"><GraduationCap size={20} /></span>
                                <div><h3 className="text-sm font-semibold">{item.school}</h3><p className="text-xs text-gray-500">{item.degree}</p></div>
                            </div>
                        ))}
                    </Card>

                    <Card title="Skills" add onAction={() => openDialog("skill")}>
                        {!skills.length && <p className="text-sm text-gray-400">No skills added yet.</p>}
                        <div className="flex flex-wrap gap-2">
                            {skills.map((item) => <>
                                <span key={item.id} className="bg-orange-50 px-2 py-1 text-xs text-orange-500">{item.name}</span>
                                <button className={buttonStyle}><Pencil size={13}/></button>
                            </>)}
                        </div>
                    </Card>
                </div>

                <div className="space-y-5">
                    <Card title="Additional Details">
                        <div className="space-y-5 text-gray-500">
                            {profile.number && <div className="flex gap-3"><Phone size={15} /><div><p className="text-[10px]">Phone</p><p className="text-xs">{profile.number}</p></div></div>}
                            {!profile.email && <p className="text-sm text-gray-400">No email added yet.</p>}
                        </div>
                    </Card>
                </div>
            </div>
            {dialog && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={closeDialog}
                >
                    <div
                        className="w-full max-w-md bg-white p-6 shadow-xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-5 flex justify-between">
                            <h2 className="font-semibold">
                                {dialog === "about" ? (<p>Edit {dialog}</p>)
                                    : (<p>ADD {dialog}</p>)
                                }
                            </h2>

                            <button type="button" onClick={closeDialog}>
                                ×
                            </button>
                        </div>

                        <div className="space-y-3">
                            {fields[dialog]?.map(
                                ([name, placeholder, type = "text"]) => (
                                    <input
                                        key={name}
                                        name={name}
                                        type={type}
                                        placeholder={placeholder}
                                        className={inputStyle}
                                    />
                                )
                            )}

                            {dialog === "about" && (
                                <textarea
                                    name="about"
                                    placeholder="Description"
                                    className={inputStyle}
                                    rows="4"
                                />
                            )}
                        </div>

                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={closeDialog}
                                className="border px-4 py-2 text-sm"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="bg-orange-500 px-4 py-2 text-sm text-white"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

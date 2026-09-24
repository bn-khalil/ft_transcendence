import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    Briefcase, ExternalLink, GraduationCap, Languages,
    Mail, MapPin, Pencil, Phone, Plus, X,
} from "lucide-react";
import { getUserProfile, getUserProfileWithID } from "../../network/lib/user";

const buttonStyle = "border border-gray-200 p-1.5 text-orange-500 hover:bg-orange-50";

function Section({ title, owner, onAdd, onEdit, children }) {
    return (
        <div className="border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
                {owner && (
                    <div className="flex gap-2">
                        {onAdd && <button onClick={onAdd} className={buttonStyle}><Plus size={14} /></button>}
                        {onEdit && <button onClick={onEdit} className={buttonStyle}><Pencil size={13} /></button>}
                    </div>
                )}
            </div>
            {children}
        </div>
    );
}

function ProfileCard({ profile, owner }) {
    const name = `${profile.firstname || ""} ${profile.lastname || ""}`.trim() || "User";
    const image = profile.image?.startsWith("http")
        ? profile.image
        : profile.image && `http://127.0.0.1:3000/public/${profile.image}`;

    return (
        <div className="overflow-hidden border border-gray-200 bg-white">
            <div className="relative h-36 overflow-hidden bg-[#f9dce7]">
                <div className="absolute left-[35%] h-full w-[23%] -skew-x-12 bg-[#cb8eaa]" />
                <div className="absolute left-[52%] h-full w-[30%] -skew-x-12 bg-[#875093]" />
                <div className="absolute left-[77%] h-full w-[30%] -skew-x-12 bg-[#43246f]" />
                {owner && <Link to="/settings" className="absolute right-4 top-4 border border-white/40 p-1.5 text-white"><Pencil size={13} /></Link>}
            </div>

            <div className="p-6">
                <div className="flex justify-between">
                    {image ? (
                        <img src={image} alt={name} className="relative z-10 -mt-16 h-24 w-24 rounded-full border-4 border-white object-cover" />
                    ) : (
                        <div className="relative z-10 -mt-16 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-sky-500 text-2xl text-white">{name[0]}</div>
                    )}
                    {owner && <Link to="/settings" className="h-fit border border-orange-300 px-4 py-2 text-xs font-semibold text-orange-500">Edit Profile</Link>}
                </div>

                <div className="mt-3 sm:ml-28 sm:-mt-11">
                    <h1 className="text-xl font-bold text-gray-900">{name}</h1>
                    <p className="mt-1 text-sm text-gray-600">{profile.headline || "Add your professional title"}</p>
                    {profile.location && <p className="mt-2 flex gap-1 text-xs text-gray-500"><MapPin size={14} />{profile.location}</p>}
                    {profile.isComplete && <span className="mt-3 inline-block bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-600">OPEN FOR OPPORTUNITIES</span>}
                </div>
            </div>
        </div>
    );
}

function EditDialog({ dialog, profile, close }) {
    if (!dialog) return null;

    const titles = {
        about: "About Me",
        urls: "URLs",
        skills: "Skills",
        social: "Social Links",
        experience: "Experience",
        education: "Education",
        details: "Additional Details",
    };

    const item = dialog.item;
    const list = dialog.type === "social" ? profile.socialLinks : profile[dialog.type];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={close}>
            <div onMouseDown={(e) => e.stopPropagation()} className="w-full max-w-md bg-white p-6 shadow-xl">
                <div className="mb-5 flex justify-between">
                    <h2 className="font-semibold">Edit {titles[dialog.type]}</h2>
                    <button onClick={close}><X size={18} /></button>
                </div>

                <div className="space-y-3">
                    {dialog.type === "about" && <textarea defaultValue={profile.about} rows="6" className="w-full border p-3 text-sm" placeholder="Tell us about yourself" />}

                    {["urls", "skills", "social"].includes(dialog.type) && <textarea defaultValue={(list || []).join(", ")} rows="4" className="w-full border p-3 text-sm" placeholder="Separate items with commas" />}

                    {dialog.type === "experience" && <>
                        <input defaultValue={item.title} className="w-full border p-3 text-sm" placeholder="Job title" />
                        <input defaultValue={item.company} className="w-full border p-3 text-sm" placeholder="Company" />
                        <textarea defaultValue={item.description} className="w-full border p-3 text-sm" placeholder="Description" />
                    </>}

                    {dialog.type === "education" && <>
                        <input defaultValue={item.institution} className="w-full border p-3 text-sm" placeholder="School or university" />
                        <input defaultValue={item.degree} className="w-full border p-3 text-sm" placeholder="Degree" />
                    </>}

                    {dialog.type === "details" && <>
                        <input defaultValue={profile.email} className="w-full border p-3 text-sm" placeholder="Email" />
                        <input defaultValue={profile.number} className="w-full border p-3 text-sm" placeholder="Phone" />
                        <input defaultValue={profile.location} className="w-full border p-3 text-sm" placeholder="Location" />
                        <input defaultValue={profile.languages} className="w-full border p-3 text-sm" placeholder="Languages" />
                    </>}
                </div>

                <div className="mt-5 flex justify-end">
                    <button onClick={close} className="border px-4 py-2 text-sm">Close</button>
                </div>
            </div>
        </div>
    );
}

function Tags({ items, empty }) {
    if (!items?.length) return <p className="text-sm text-gray-400">{empty}</p>;
    return <div className="flex flex-wrap gap-2">{items.map((item) => <span key={item} className="bg-orange-50 px-2 py-1 text-xs text-orange-500">{item}</span>)}</div>;
}

export default function UserProfilePage() {
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [dialog, setDialog] = useState(null);
    const [error, setError] = useState(false);
    const owner = !id;

    useEffect(() => {
        const request = id ? getUserProfileWithID({ id }) : getUserProfile();
        request.then((res) => setProfile(res.data)).catch(() => setError(true));
    }, [id]);

    function openEditor(type, item = {}) {
        setDialog({ type, item });
    }

    if (error) return <p className="p-6 text-red-600">This profile could not be loaded.</p>;
    if (!profile) return <div className="m-6 h-64 animate-pulse bg-gray-100" />;

    return (
        <div className="min-h-screen bg-white p-4 sm:p-8">
            <div className="mx-auto grid max-w-[1210px] gap-5 lg:grid-cols-[2.1fr_1fr]">
                <div className="space-y-5">
                    <ProfileCard profile={profile} owner={owner} />

                    <Section title="About Me" owner={owner} onEdit={() => openEditor("about")}>
                        <p className="whitespace-pre-line text-sm leading-6 text-gray-600">{profile.about || "Add a short introduction about yourself."}</p>
                    </Section>

                    <Section title="URLs" owner={owner} onAdd={() => openEditor("urls")} onEdit={() => openEditor("urls")}>
                        <Tags items={profile.urls} empty="No URLs added yet." />
                    </Section>

                    <Section title="Experiences" owner={owner} onAdd={() => openEditor("experience")}>
                        {!profile.experiences?.length && <p className="text-sm text-gray-400">No experience added yet.</p>}
                        {profile.experiences?.map((item, index) => (
                            <div key={index} className="mb-6 flex gap-4 last:mb-0">
                                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white ${index ? "bg-black" : "bg-sky-500"}`}><Briefcase size={19} /></span>
                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <div><h3 className="text-sm font-semibold">{item.title}</h3><p className="mt-1 text-xs text-gray-500">{item.company}</p></div>
                                        {owner && <button onClick={() => openEditor("experience", item)} className={buttonStyle}><Pencil size={12} /></button>}
                                    </div>
                                    <p className="mt-3 text-xs leading-5 text-gray-600">{item.description}</p>
                                </div>
                            </div>
                        ))}
                    </Section>

                    <Section title="Educations" owner={owner} onAdd={() => openEditor("education")}>
                        {!profile.educations?.length && <p className="text-sm text-gray-400">No education added yet.</p>}
                        {profile.educations?.map((item, index) => (
                            <div key={index} className="mb-6 flex gap-4 last:mb-0">
                                <span className={`flex h-12 w-12 shrink-0 items-center justify-center text-white ${index ? "bg-[#173c68]" : "bg-[#8c2638]"}`}><GraduationCap size={20} /></span>
                                <div className="flex flex-1 justify-between">
                                    <div><h3 className="text-sm font-semibold">{item.institution}</h3><p className="mt-1 text-xs text-gray-500">{item.degree}</p></div>
                                    {owner && <button onClick={() => openEditor("education", item)} className={buttonStyle}><Pencil size={12} /></button>}
                                </div>
                            </div>
                        ))}
                    </Section>

                    <Section title="Skills" owner={owner} onAdd={() => openEditor("skills")} onEdit={() => openEditor("skills")}>
                        <Tags items={profile.skills} empty="No skills added yet." />
                    </Section>
                </div>

                <div className="space-y-5">
                    <Section title="Additional Details" owner={owner} onEdit={() => openEditor("details")}>
                        <div className="space-y-4 text-gray-600">
                            {[[Mail, "Email", profile.email], [Phone, "Phone", profile.number], [Languages, "Languages", profile.languages]].map(([Icon, label, value]) => value && (
                                <div key={label} className="flex gap-3"><Icon size={15} /><p><span className="block text-[10px] text-gray-400">{label}</span><span className="text-xs">{value}</span></p></div>
                            ))}
                            {!profile.email && !profile.number && !profile.languages && <p className="text-sm text-gray-400">No details added yet.</p>}
                        </div>
                    </Section>

                    <Section title="Social Links" owner={owner} onEdit={() => openEditor("social")}>
                        <div className="space-y-4">
                            {!profile.socialLinks?.length && <p className="text-sm text-gray-400">No social links added yet.</p>}
                            {profile.socialLinks?.map((link) => (
                                <div key={link} className="flex gap-3"><ExternalLink size={14} className="text-gray-400" /><a href={link.startsWith("http") ? link : `https://${link}`} className="truncate text-xs text-orange-500">{link}</a></div>
                            ))}
                        </div>
                    </Section>
                </div>
            </div>

            <EditDialog dialog={dialog} profile={profile} close={() => setDialog(null)} />
        </div>
    );
}

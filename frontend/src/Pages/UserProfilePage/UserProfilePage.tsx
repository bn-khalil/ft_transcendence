// @ts-nocheck
import { Profiler, useEffect, useState } from "react";
import { useNavigate, Link, useParams, data } from "react-router-dom";
import { BACK_URL } from "../AuthPages/global.ts";
import {
    Briefcase,
    GraduationCap,
    Mail,
    MapPin,
    MessageCircle,
    Pencil,
    Phone,
    Plus,
    Sparkles,
    UserPlus,
    UserRound,
    Users,
    UserSearch,
    X
} from "lucide-react";
import {
    accept,
    block,
    createEducation,
    createExperience,
    createSkill,
    getEducations,
    getEducationsByUser,
    getExperiences,
    getExperiencesByUser,
    getFriendShip,
    getSkills,
    getSkillsByUser,
    getUserProfile,
    getUserProfileWithID,
    removeEducation,
    removeExperience, removeSkill,
    sendReq,
    unblock,
    unfollow,
    updateAbout,
    updateEducation,
    updateExperience,
    updateSkill,
} from "../../network/lib/user.ts";

import { FaLess } from "react-icons/fa";
import { email, z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import useUserStore from "./../AuthPages/userStore.ts";
import ConfirmationDialog from "../../Components/Common/ConfirmationDialog.tsx";
import { Title } from "@tremor/react";
import cover from "../../assets/cover.png"
import { axiosClient } from "../../network/apiClient.ts";
import { getAuthProfileWithID } from "../../network/lib/auth.ts";

const buttonStyle = "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-none border border-gray-200 bg-white text-gray-500 transition-colors hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
const primaryActionStyle = "inline-flex min-h-10 items-center justify-center gap-2 rounded-none bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
const secondaryActionStyle = "inline-flex min-h-10 items-center justify-center gap-2 rounded-none border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition-colors hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
const inputStyle = "w-full rounded-none border border-gray-200 bg-gray-50/60 px-3.5 py-3 text-sm text-gray-800 outline-none transition-colors placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100";
const textWrap = "min-w-0 max-w-full [overflow-wrap:anywhere]";

function Card({ owner, title, add, onAction, children, icon: Icon, count }) {
    return (
        <section className="min-w-0 rounded-none border border-gray-200/80 bg-white p-5 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    {Icon && <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none bg-orange-50 text-orange-500"><Icon size={17} aria-hidden="true" /></span>}
                    <h2 className="text-[15px] font-bold tracking-tight text-gray-900">{title}</h2>
                    {count !== undefined && <span className="rounded-none bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">{count}</span>}
                </div>
                {owner &&
                    <button type="button" onClick={onAction} className={buttonStyle} aria-label={`${add ? "Add" : "Edit"} ${title.toLowerCase()}`}>
                        {add ? <Plus size={14} /> : <Pencil size={13} />}
                    </button>
                }
            </div>
            {children}
        </section>
    );
}
function showDate(date) {
    if (!date) return "Present";

    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
    });
}
export default function UserProfilePage() {
    const text = (label) => z.string().trim().min(4, `${label} is required`).max(20, `${label} max reached`);
    const description = (label) => z.string().trim().min(4, `${label} is required`).max(150, `${label} max reached`);
    const date = (label) => z.string()
        .min(1, `${label} is required`)
        .pipe(z.iso.date({ error: "Choose a valid date with a four-digit year" }))
        .refine((value) => value >= "0001-01-01", {
            message: "Year must be between 0001 and 9999",
        })
        .refine((value) => value <= new Date().toISOString().split("T")[0], {
            message: `${label} cannot be in the future`,
        });
    const about = (label) => z.string().trim().min(10, `${label} is required`).max(500, `${label} max reached`);

    const schemas = {
        about: z.object({
            about: about("about")
        }),
        skill: z.object({
            name: text("Skill")
        }),
        education: z.object({
            school: text("School"),
            degree: text("Degree"),
            from: date("Start Date"),
            to: date("End Date"),
            about: description("Description")
        }).refine((data) => data.to >= data.from, {
            path: ["to"],
            message: "End date must be on or after the start date"
        }),
        experience: z.object({
            title: text("Job title"),
            company: text("Company"),
            contract: text("Contract"),
            location: text("Location"),
            from: date("Start date"),
            to: date("End date"),
            about: description("Description"),
        }).refine((data) => data.to >= data.from, {
            path: ["to"],
            message: "End date must be on or after the start date",
        })
    }
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [experiences, setExperiences] = useState([]);
    const [educations, setEducations] = useState([]);
    const [skills, setSkills] = useState([]);
    const [dialog, setDialog] = useState(null);
    const {
        register,
        reset,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schemas[dialog] || schemas.about),
        defaultValues: {},
    });
    const [dialogData, setDialogData] = useState({});
    const [dialogError, setDialogError] = useState("");
    const [saving, setSaving] = useState(false)
    const [removing, setRemoving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [friendShip, setFriendShip] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);
    const navigate = useNavigate();
    const [confirmatioC, setConfirmationC] = useState(null);

    const logedInUserId = useUserStore((state) => state.user.id);
    const role = useUserStore((state) => state.user.role);
    const owner = !id;
    const [online, setOnline] = useState(false);

    async function loadPage() {
        try {

            setLoading(true);
            setError("");

            const userResponse = await (id
                ? getUserProfileWithID({ id })
                : getUserProfile());

            const user = userResponse.data;
            if (!user?.id) {
                setError("This user no longer exists.");
                return;
            }
            const accRes = await getAuthProfileWithID({ id: user.authId })
                .catch(() => null);
            setProfile({ ...user, email: accRes?.data?.email ?? "" });
            const experiencesResponse = await (owner
                ? getExperiencesByUser()
                : getExperiences({ id }))

            const skillsResponse = await (owner
                ? getSkillsByUser()
                : getSkills({ id }))

            if (!owner) {
                if (role === "USER") {
                    try {
                        const response = await getFriendShip(user.id);
                        setFriendShip(response.data);
                    } catch (e) {
                        setFriendShip("ERROR");
                    }
                }
                axiosClient.get(`/chat/presence/${user.id}`)
                    .then((res) => setOnline(res.data))
                    .catch(() => setOnline(false));
            }

            const educationsResponse = await (owner
                ? getEducationsByUser()
                : getEducations({ id }))

            setExperiences(owner
                ? experiencesResponse.data
                : experiencesResponse.data);
            setSkills(owner
                ? skillsResponse.data
                : skillsResponse.data);
            setEducations(owner
                ? educationsResponse.data
                : educationsResponse.data);


        } catch (error) {
            setError("This profile could not be loaded.");
        } finally {
            setLoading(false);
        }
    }
    function openDialog(name, item = {}) {
        const data = { ...item };

        if (data.from) {
            data.from = data.from.slice(0, 10);
        }

        if (data.to) {
            data.to = data.to.slice(0, 10);
        }
        setDialog(name);
        setDialogData(data);
        reset(data);
        setDialogError("")
    }
    function closeDialog() {
        setDialog(null);
    }

    useEffect(() => {
        const isOner = id && logedInUserId != null && String(logedInUserId) === String(id);

        if (isOner) {
            navigate("/@me/profile", { replace: true });
            return;
        }
        loadPage();
    }, [id, logedInUserId, navigate]);

    if (loading) {
        return (
            <div className="min-h-full bg-[#f7f8fa] p-4 sm:p-6 lg:p-8" role="status" aria-label="Loading profile">
                <div className="mx-auto max-w-[1210px] animate-pulse space-y-6">
                    <div className="overflow-hidden rounded-none border border-gray-200 bg-white">
                        <div className="h-40 bg-orange-100/50 sm:h-44" />
                        <div className="space-y-3 px-6 pb-8">
                            <div className="relative -mt-12 mb-4 h-24 w-24 rounded-none border-4 border-white bg-gray-200" />
                            <div className="h-5 w-48 rounded-none bg-gray-100" />
                            <div className="h-3 w-64 max-w-full rounded-none bg-gray-100" />
                        </div>
                    </div>
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                        <div className="h-52 rounded-none border border-gray-200 bg-white" />
                        <div className="h-40 rounded-none border border-gray-200 bg-white" />
                    </div>
                    <span className="sr-only">Loading profile...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return <div className="m-4 rounded-none border border-red-100 bg-red-50 px-6 py-5 text-sm text-red-600 sm:m-8" role="alert">{error}</div>;
    }

    const image = !profile.image
        ? '/profile.jpeg'
        : `${BACK_URL}/public/${profile.image}`;

    const fields = {
        about: [
            ["about", "Description", "textArea"]
        ],
        skill: [
            ["name", "Skill"],
        ],

        education: [
            ["school", "School"],
            ["degree", "Degree"],
            ["from", "Start date", "date"],
            ["to", "End date", "date"],
            ["about", "Description", "textArea"]
        ],

        experience: [
            ["title", "Job title"],
            ["company", "Company"],
            ["contract", "Contract"],
            ["location", "Location"],
            ["from", "Start date", "date"],
            ["to", "End date", "date"],
            ["about", "Description", "textArea"]
        ],
    };

    async function saveData(values) {
        try {
            setDialogError("")
            setSaving(true)
            if (dialog === "about") {

                const res = await updateAbout({
                    about: values.about,
                });
                if (!res.data) {
                    throw new Error("The profile don't apply the updated")
                }
                setProfile((oldProfile) => ({
                    ...oldProfile,
                    about: res.data.about,
                }));
            }
            if (dialog === "experience") {
                const data = {
                    title: values.title,
                    company: values.company,
                    contract: values.contract,
                    location: values.location,
                    from: values.from,
                    to: values.to,
                    about: values.about,
                };

                if (dialogData.id) {
                    const response = await updateExperience(
                        {
                            id: dialogData.id,
                            ...data
                        }
                    );

                    setExperiences((items) =>
                        items.map((item) =>
                            item.id === dialogData.id
                                ? response.data
                                : item
                        )
                    );
                } else {
                    const response = await createExperience(data);

                    setExperiences((items) => [
                        ...items,
                        response.data,
                    ]);
                }
            }
            if (dialog === "education") {
                const data = {
                    school: values.school,
                    degree: values.degree,
                    from: values.from,
                    to: values.to,
                    about: values.about,
                };

                if (dialogData.id) {
                    const response = await updateEducation({
                        id: dialogData.id,
                        ...data,
                    });

                    setEducations((items) =>
                        items.map((item) =>
                            item.id === dialogData.id
                                ? response.data
                                : item
                        )
                    );
                } else {
                    const response = await createEducation(data);
                    setEducations((items) => [
                        ...items,
                        response.data,
                    ]);
                }
            }
            if (dialog === "skill") {
                const data = {
                    name: values.name,
                };

                if (dialogData.id) {
                    const response = await updateSkill({
                        id: dialogData.id,
                        name: values.name,
                    });

                    setSkills((items) =>
                        items.map((item) =>
                            item.id === dialogData.id
                                ? response.data
                                : item
                        )
                    );
                } else {
                    const response = await createSkill(data);

                    setSkills((items) => [
                        ...items,
                        response.data,
                    ]);
                }
            }
            closeDialog();
        } catch (e) {
            setDialogError(e.response?.data?.message ||
                "The information could not be saved.")
        } finally {
            setSaving(false)
        }
    }
    async function removeData() {
        if (!dialogData.id)
            return;
        try {
            setRemoving(true);
            setDialogError("");

            if (dialog === "experience") {
                await removeExperience(dialogData.id);
                setExperiences((items) => (
                    items.filter((item) => item.id != dialogData.id)
                ));
            }

            if (dialog === "education") {
                await removeEducation(dialogData.id);
                setEducations((items) =>
                    items.filter((item) => item.id != dialogData.id));
            }
            if (dialog === "skill") {
                await removeSkill(dialogData.id);
                setSkills((items) =>
                    items.filter((item) => item.id != dialogData.id))
            }
            closeDialog();
        } catch (e) {
            setDialogError(e?.response?.data?.message ||
                "The item could not be removed");
        } finally {
            setRemoving(false);
        }
    }
    async function sentFollow() {
        if (friendShip !== "NONE" || actionLoading) return;

        setActionLoading(true)
        try {
            await sendReq(profile.id);
            setFriendShip("PENDING");
        } finally {
            setActionLoading(false);
        }
    }
    async function cancelFollow() {
        setActionLoading(true);
        try {
            await unfollow(profile.id);
            setFriendShip("NONE");
        } catch {
            setFriendShip("PENDING");
        } finally {
            setActionLoading(false);
        }
    }
    async function acceptFollow() {
        setActionLoading(true);
        try {
            await accept(profile.id);
            setFriendShip("ACCEPTED");
        } finally {
            setActionLoading(false);
        }
    }
    async function removeFollow() {
        setActionLoading(true);
        try {
            await unfollow(profile.id);
            setFriendShip("NONE");
            setMoreOpen(false);
        } finally {
            setActionLoading(false);
        }
    }
    async function blockFriend() {
        setActionLoading(true);
        try {
            await block(profile.id);
            setFriendShip("UNBLOCK");
            setMoreOpen(false);
        } finally {
            setActionLoading(false);
        }
    }
    async function unblockFriend() {
        setActionLoading(true);
        try {
            await unblock(profile.id);
            setFriendShip("ACCEPTED");
        } finally {
            setActionLoading(false);
        }
    }
    return (
        <div className="min-h-full bg-[#fcfafa] p-4 sm:p-6 lg:p-8">
            <div className="mx-auto grid min-w-0 max-w-[1210px] grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] lg:gap-6">
                <section className="min-w-0 rounded-none border border-gray-200/80 bg-white shadow-[0_2px_8px_-4px_rgba(15,23,42,0.08)] lg:col-span-2">
                    <div className="relative h-36 overflow-hidden rounded-none bg-orange-50 sm:h-44">
                        <img src={cover} alt="" className="h-full w-full object-cover object-center" />
                        <div className="absolute inset-0 bg-gradient-to-t from-orange-100/30 to-transparent" aria-hidden="true" />
                    </div>
                    <div className="px-5 pb-6 sm:px-7 sm:pb-7">
                        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                            <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-end sm:gap-5">
                                <div className="relative z-10 -mt-12 h-24 w-24 shrink-0 self-start rounded-full border-[5px] border-white bg-orange-100 text-orange-600 shadow-sm sm:-mt-10 sm:h-28 sm:w-28">
                                    {image ? (
                                        <>
                                            <img
                                                src={image}
                                                alt={`${profile.firstname}'s profile`}
                                                className="h-full w-full object-cover rounded-full"
                                            />
                                            {!owner && (
                                                <span title={online ? "Online" : "Offline"}
                                                    className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-[3px] border-white ${online ? "bg-emerald-500" : "bg-gray-400"}`}>
                                                </span>
                                            )
                                            }
                                        </>
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center">
                                            <UserRound size={36} />
                                        </div>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1 sm:pt-5">
                                    <h1 className={`${textWrap} text-2xl font-bold tracking-tight text-gray-900 sm:text-[28px] sm:leading-tight`}>
                                        {profile.firstname} {profile.lastname}
                                    </h1>
                                    <p className={`${textWrap} mt-1.5 text-sm leading-relaxed text-gray-500`}>
                                        {profile.headline || "Add your professional title"}
                                    </p>

                                    {profile.location && (
                                        <p className="mt-3 flex min-w-0 items-start gap-1.5 text-xs text-gray-500">
                                            <MapPin size={14} className="mt-0.5 shrink-0 text-gray-400" />
                                            <span className={textWrap}>{profile.location}</span>
                                        </p>
                                    )}

                                    {profile.isComplete && (
                                        <span className="mt-3 inline-flex items-center gap-1.5 rounded-none border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" /> Open for opportunities
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-gray-100 pt-4 xl:border-0 xl:pt-0">

                                {owner ? (
                                    <>
                                        <button type="button" onClick={() => navigate("/@me/mynetwork/followers")} className={secondaryActionStyle}>
                                            <Users className="w-4 h-4" />
                                            Network
                                        </button>
                                        <Link
                                            to="/settings"
                                            className={primaryActionStyle}
                                        >
                                            <Pencil size={13} />
                                            Edit Profile
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        {["NONE", "PENDING", "PENDING_RECEIVED", "ACCEPTED"].includes(friendShip) && (
                                            <button
                                                type="button"
                                                onClick={() => navigate("/@me/chats", {
                                                    state: { targetUserId: profile.id }
                                                })}
                                                className={secondaryActionStyle}
                                            >
                                                <MessageCircle size={15} />
                                                Message
                                            </button>
                                        )}

                                        {friendShip === "NONE" && (
                                            <button
                                                type="button"
                                                onClick={sentFollow}
                                                disabled={actionLoading}
                                                className={primaryActionStyle}
                                            >
                                                <UserPlus size={15} />
                                                Follow
                                            </button>
                                        )}

                                        {friendShip === "PENDING" && (
                                            <button
                                                type="button"
                                                onClick={() => setConfirmationC({
                                                    title: `Cancel follow request?`,
                                                    message: `Cancel your follow request to ${profile.firstname}?`,
                                                    action: cancelFollow,
                                                })}
                                                disabled={actionLoading}
                                                className={secondaryActionStyle}
                                            >
                                                Pending
                                            </button>
                                        )}

                                        {friendShip === "PENDING_RECEIVED" && (
                                            <button
                                                type="button"
                                                onClick={acceptFollow}
                                                disabled={actionLoading}
                                                className={primaryActionStyle}
                                            >
                                                Accept
                                            </button>
                                        )}

                                        {friendShip === "ACCEPTED" && (
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() => setMoreOpen(!moreOpen)}
                                                    disabled={actionLoading}
                                                    className={secondaryActionStyle}
                                                >
                                                    More
                                                </button>

                                                {moreOpen && (
                                                    <div className="absolute right-0 bottom-full z-20 mb-2 min-w-40 rounded-none border border-gray-200 bg-white p-1 shadow-lg">
                                                        <button
                                                            type="button"
                                                            onClick={removeFollow}
                                                            disabled={actionLoading}
                                                            className="block w-full rounded-none px-3 py-2.5 text-left text-xs font-medium text-gray-600 hover:bg-gray-50"
                                                        >
                                                            Unfollow
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setConfirmationC({
                                                                title: `Block User`,
                                                                message: `Are you sure you want to block ${profile.firstname}?`,
                                                                action: blockFriend,
                                                            })}
                                                            disabled={actionLoading}
                                                            className="block w-full rounded-none px-3 py-2.5 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                                                        >
                                                            Block
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {friendShip === "UNBLOCK" && (
                                            <button
                                                type="button"
                                                onClick={unblockFriend}
                                                disabled={actionLoading}
                                                className={secondaryActionStyle}
                                            >
                                                Unblock
                                            </button>
                                        )}

                                        {friendShip === "ERROR" && (
                                            <p className="text-xs text-red-600">
                                                Could not load friendship status.
                                            </p>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                <div className="min-w-0 space-y-5 lg:space-y-6">
                    <Card owner={owner} title="About me" icon={UserRound} onAction={() => openDialog("about", { about: profile.about })}>
                        <p className={`${textWrap} whitespace-pre-wrap text-sm leading-7 text-gray-600`}>{profile.about || "No information added yet."}</p>
                    </Card>

                    <Card
                        owner={owner}
                        title="Experience"
                        icon={Briefcase}
                        count={experiences.length}
                        add
                        onAction={() => openDialog("experience")}
                    >
                        {!experiences.length && (
                            <p className="rounded-none border border-dashed border-gray-200 bg-gray-50/50 px-4 py-6 text-center text-sm text-gray-400">
                                No experience added yet.
                            </p>
                        )}

                        {experiences.map((item) => (
                            <div
                                key={item.id}
                                className="relative flex gap-3 border-b border-gray-100 py-6 first:pt-0 last:border-0 last:pb-0 sm:gap-4"
                            >
                                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-none border border-orange-100 bg-orange-50 text-orange-500 sm:h-11 sm:w-11">
                                    <Briefcase size={20} />
                                </div>

                                <div className={`min-w-0 flex-1 ${owner ? "pr-9" : ""}`}>
                                    <h3 className={`${textWrap} text-sm font-bold text-gray-800`}>
                                        {item.title}
                                    </h3>

                                    <p className={`${textWrap} mt-1 text-xs text-gray-500`}>
                                        {item.company}

                                        {item.contract && (
                                            <span> · {item.contract.toUpperCase()}</span>
                                        )}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-400">
                                        {showDate(item.from)} – {showDate(item.to)}
                                    </p>

                                    {item.location && (
                                        <p className="mt-1 flex min-w-0 items-start gap-1 text-xs text-gray-400">
                                            <MapPin size={12} className="mt-0.5 shrink-0" />
                                            <span className={textWrap}>{item.location}</span>
                                        </p>
                                    )}

                                    {item.about && (
                                        <p className={`${textWrap} mt-3 whitespace-pre-wrap text-xs leading-5 text-gray-600`}>
                                            {item.about}
                                        </p>
                                    )}
                                </div>

                                {owner && (
                                    <button
                                        type="button"
                                        onClick={() => openDialog("experience", item)}
                                        className={`${buttonStyle} absolute right-0 top-0`}
                                        title="Edit experience"
                                    >
                                        <Pencil size={13} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </Card>

                    <Card
                        owner={owner}
                        title="Education"
                        icon={GraduationCap}
                        count={educations.length}
                        add
                        onAction={() => openDialog("education")}
                    >
                        {!educations.length && (
                            <p className="rounded-none border border-dashed border-gray-200 bg-gray-50/50 px-4 py-6 text-center text-sm text-gray-400">
                                No education added yet.
                            </p>
                        )}

                        {educations.map((item) => (
                            <div
                                key={item.id}
                                className="relative flex gap-3 border-b border-gray-100 py-6 first:pt-0 last:border-0 last:pb-0 sm:gap-4"
                            >
                                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-none border border-indigo-100 bg-indigo-50 text-indigo-500 sm:h-11 sm:w-11">
                                    <GraduationCap size={20} />
                                </div>

                                <div className={`min-w-0 flex-1 ${owner ? "pr-9" : ""}`}>
                                    <h3 className={`${textWrap} text-sm font-bold text-gray-800`}>
                                        {item.school}
                                    </h3>

                                    <p className={`${textWrap} mt-1 text-xs text-gray-500`}>
                                        {item.degree}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-400">
                                        {showDate(item.from)} – {showDate(item.to)}
                                    </p>

                                    {item.about && (
                                        <p className={`${textWrap} mt-3 whitespace-pre-wrap text-xs leading-5 text-gray-600`}>
                                            {item.about}
                                        </p>
                                    )}
                                </div>

                                {owner && (
                                    <button
                                        type="button"
                                        onClick={() => openDialog("education", item)}
                                        className={`${buttonStyle} absolute right-0 top-0`}
                                        title="Edit education"
                                    >
                                        <Pencil size={13} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </Card>

                    <Card owner={owner} title="Skills" icon={Sparkles} count={skills.length} add onAction={() => openDialog("skill")}>
                        {!skills.length && <p className="rounded-none border border-dashed border-gray-200 bg-gray-50/50 px-4 py-6 text-center text-sm text-gray-400">No skills added yet.</p>}
                        <div className="flex flex-wrap gap-2">
                            {skills.map((item) => <div key={item.id} className={`flex min-w-0 max-w-full items-center gap-2 rounded-none border border-orange-100 bg-orange-50/60 py-1.5 pl-3 ${owner ? "pr-1.5" : "pr-3"}`}>
                                <span className={`${textWrap} text-xs font-medium text-gray-700`}>{item.name}</span>
                                {owner &&
                                    <button
                                        type="button"
                                        onClick={() => openDialog("skill", item)}
                                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-none text-orange-400 transition-colors hover:bg-orange-100 hover:text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                                        aria-label={`Edit ${item.name}`}
                                    >
                                        <Pencil size={13} />
                                    </button>
                                }
                            </div>)}
                        </div>
                    </Card>
                </div>

                <aside className="min-w-0 lg:sticky lg:top-6">
                    <Card owner={owner} title="Contact details" icon={Mail} onAction={() => { owner && navigate("/settings") }}>
                        <div className="space-y-5 text-gray-500">
                            {profile.number &&
                                <div className="flex min-w-0 items-start gap-3">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none bg-gray-50 text-gray-400"><Phone size={15} /></span>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                            Phone
                                        </p>
                                        <p className={`${textWrap} mt-1 text-xs font-medium leading-5 text-gray-700`}>
                                            {profile.number}
                                        </p>
                                    </div>
                                </div>
                            }
                            {profile.email ?
                                <div className="flex min-w-0 items-start gap-3">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none bg-gray-50 text-gray-400"><Mail size={15} /></span>
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                            Email
                                        </p>
                                        <p className={`${textWrap} mt-1 text-xs font-medium leading-5 text-gray-700`}>
                                            {profile.email}
                                        </p>
                                    </div>
                                </div>
                                : <p className="text-xs leading-5 text-gray-400">No email added yet.</p>}
                        </div>
                    </Card>
                </aside>
            </div>
            {dialog && !confirmatioC && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-950/40 p-4 backdrop-blur-sm"
                    onClick={closeDialog}
                >
                    <div
                        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-none border border-gray-100 bg-white p-5 shadow-2xl sm:p-7"
                        onClick={(event) => event.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="profile-edit-title"
                    >
                        <div className="mb-6 flex items-center justify-between gap-4 border-b border-gray-100 pb-5">
                            <h2 id="profile-edit-title" className="text-lg font-bold capitalize tracking-tight text-gray-900">
                                {dialog === "about" || dialogData.id ? "Edit" : "Add"} {dialog}
                            </h2>

                            <button type="button" onClick={closeDialog} className={buttonStyle} aria-label="Close dialog">
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(saveData)} noValidate className="space-y-4">
                            {fields[dialog]?.map(([name, placeholder, type = "text"]) => (
                                <div key={name}>
                                    <label htmlFor={`profile-${dialog}-${name}`} className="mb-1.5 block text-xs font-semibold text-gray-600">{placeholder}</label>
                                    {type === "textArea" ? (
                                        <textarea
                                            {...register(name)}
                                            id={`profile-${dialog}-${name}`}
                                            placeholder={placeholder}
                                            className={inputStyle}
                                            rows={4}
                                        />
                                    ) : (
                                        <input
                                            {...register(name)}
                                            id={`profile-${dialog}-${name}`}
                                            type={type}
                                            min={type === "date" ? "0001-01-01" : undefined}
                                            max={type === "date" ? "9999-12-31" : undefined}
                                            placeholder={placeholder}
                                            className={inputStyle}
                                        />
                                    )}

                                    {errors[name] && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors[name].message}
                                        </p>
                                    )}
                                </div>
                            ))}
                            <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-5">
                                <button
                                    type="button"
                                    onClick={closeDialog}
                                    className={secondaryActionStyle}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className={primaryActionStyle}
                                    disabled={saving}

                                >
                                    {saving ? <p>Saving...</p> : <p>Save</p>}
                                </button>
                                {dialogData.id && dialog !== "about" && (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmationC({
                                            title: `Remove ${dialog}`,
                                            message: `This ${dialog} will be renoved from you profile.`,
                                            action: removeData,
                                        })}
                                        disabled={removing}
                                        className="inline-flex min-h-10 items-center justify-center rounded-none border border-red-100 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {removing ? "Removing..." : "Remove"}
                                    </button>
                                )}
                            </div>
                            {dialogError && <p className="mt-4 rounded-none border border-red-100 bg-red-50 px-3 py-2.5 text-xs leading-5 text-red-600" role="alert">
                                {dialogError}
                            </p>}
                        </form>
                    </div>
                </div>
            )}
            {confirmatioC &&
                <ConfirmationDialog title={confirmatioC.title}
                    message={confirmatioC.message}
                    onCancel={() => setConfirmationC(null)}
                    onConfirm={() => {
                        const action = confirmatioC.action;
                        setConfirmationC(null);
                        action();
                    }} >
                </ConfirmationDialog>
            }
        </div>
    );
}

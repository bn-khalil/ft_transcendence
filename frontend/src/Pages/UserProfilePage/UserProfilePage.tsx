// @ts-nocheck
import { Profiler, useEffect, useState } from "react";
import {useNavigate, Link, useParams, data } from "react-router-dom";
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

const buttonStyle = "border border-gray-200 p-1.5 text-orange-500 hover:bg-orange-50";
const inputStyle = "w-full border border-gray-200 p-3 text-sm outline-none focus:border-orange-400";
const textWrap = "min-w-0 max-w-full [overflow-wrap:anywhere]";

function Card({ owner, title, add, onAction, children }) {
    return (
        <div className="min-w-0 overflow-hidden border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
                {owner &&
                    <button type="button" onClick={onAction} className={buttonStyle}>
                        {add ? <Plus size={14} /> : <Pencil size={13} />}
                    </button>
                }
            </div>
            {children}
        </div>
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
    const text = (label) => z.string().trim().min(1, `${label} is required`).max(400, `${label} max reached`);
    const date = (label) => z.string().min(1, `${label} is required`)
                            .refine((value) => !Number.isNaN(Date.parse(value)), "Choose a valid date");
    const schemas ={
        about: z.object({
            about: text("About")
        }),
        skill: z.object({
            name: text("Skill")
        }),
        education: z.object({
            school: text("School"),
            degree: text("Degree"),
            from: date("Start Date"),
            to: date("End Date"),
            about: text("Description")
        }).refine((data) => data.to >= data.from,{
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
            about: text("Description"),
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
                ?  getUserProfileWithID({ id })
                :  getUserProfile());

            const user = userResponse.data;
            const accRes = await getAuthProfileWithID({id: user.authId})
                .catch((error)=> setError(error));
            setProfile({...user, email: accRes?.data?.email ?? ""});
            const experiencesResponse = await (owner
                ? getExperiencesByUser()
                : getExperiences({id}))

            const skillsResponse = await (owner
                ? getSkillsByUser()
                : getSkills({id}))
            
            if (!owner) {
                if (role === "USER")
                {
                    try {
                        const response = await getFriendShip(user.id);
                        setFriendShip(response.data);
                    } catch(e) {
                        setFriendShip("ERROR");
                    }
                }
                axiosClient.get(`/chat/presence/${user.id}`)
                    .then((res) => setOnline(res.data))
                    .catch(() => setOnline(false));
            }

            const educationsResponse = await (owner
                ? getEducationsByUser()
                : getEducations({id}))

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
            setError(error.response?.data?.message  || "This profile could not be loaded.");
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

        if (isOner){
            navigate("/@me/profile", {replace: true});
            return;
        }
        loadPage();
    }, [id, logedInUserId, navigate]);

    if (loading) {
        return <div className="m-6 h-64 animate-pulse bg-gray-100" />;
    }

    if (error) {
        return <p className="p-6 text-red-500">{error}</p>;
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
        try{
            await sendReq(profile.id);
            setFriendShip("PENDING");
        }finally{
            setActionLoading(false);
        }
    }
    async function cancelFollow(){
        setActionLoading(true);
        try{
            await unfollow(profile.id);
            setFriendShip("NONE");
        }catch{
            setFriendShip("PENDING");
        }finally{
            setActionLoading(false);
        }
    }
    async function acceptFollow(){
        setActionLoading(true);
        try{
            await accept(profile.id);
            setFriendShip("ACCEPTED");
        }finally{
            setActionLoading(false);
        }
    }
    async function removeFollow() {
        setActionLoading(true);
        try{
            await unfollow(profile.id);
            setFriendShip("NONE");
            setMoreOpen(false);
        }finally{
            setActionLoading(false);
        }
    }
    async function blockFriend(){
        setActionLoading(true);
        try{
            await block(profile.id);
            setFriendShip("UNBLOCK");
            setMoreOpen(false);
        }finally{
            setActionLoading(false);
        }
    }
    async function unblockFriend(){
        setActionLoading(true);
        try{
            await unblock(profile.id);
            setFriendShip("ACCEPTED");
        }finally{
            setActionLoading(false);
        }
    }
    return (
        <div className="min-h-screen bg-white p-4 sm:p-8">
            <div className="mx-auto grid min-w-0 max-w-[1210px] grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
                <div className="min-w-0 space-y-5">
                    <div className="overflow-hidden border border-gray-200 bg-white">
                        <div className="relative h-36 overflow-hidden ">
                            <img src={cover} className="h-full w-full object-cover object-[center_30%]"></img>
                        </div>
                        <div className="p-4 sm:p-6">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between ">
                                <div className="flex min-w-0 items-end gap-3">
                                    <div className="self-start relative -mt-12 z-10 h-20 w-20 shrink-0 rounded-full border-4 border-white bg-sky-500 text-white sm:h-24 sm:w-24">
                                        {image ? (
                                            <>
                                                <img
                                                    src={image}
                                                    alt={`${profile.firstname}'s profile`}
                                                    className="h-full w-full object-cover rounded-full"
                                                />
                                                {!owner && (
                                                    <span title={online ? "Online" : "Offline"}
                                                        className={`absolute h-3.5 w-3.5 rounded-full bottom-0 right-2 ${online ? "bg-emerald-500" : "bg-gray-400"}`}>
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

                                    <div className="min-w-0 flex-1 pb-1">
                                        <h1 className={`${textWrap} text-lg font-bold sm:text-xl`}>
                                            {profile.firstname} {profile.lastname}
                                        </h1>
                                        <p className={`${textWrap} text-sm text-gray-600`}>
                                            {profile.headline || "Add your professional title"}
                                        </p>

                                        {profile.location && (
                                            <p className="flex min-w-0 items-start gap-1 text-xs text-gray-400">
                                                <MapPin size={14} className="mt-0.5 shrink-0" />
                                                <span className={textWrap}>{profile.location}</span>
                                            </p>
                                        )}

                                        {profile.isComplete && (
                                            <span className="mt-2 inline-block bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-600">
                                                OPEN FOR OPPORTUNITIES
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-2 sm:justify-end">
          
                                    {owner ? (
                                        <>
                                            <span onClick={()=>navigate("/@me/mynetwork/followers")} className="text-gray-900 font-semibold flex items-center gap-2 cursor-pointer ">
                                                <Users className="w-4 h-4"/>
                                                Network
                                            </span>
                                            <Link
                                                to="/settings"
                                                className="border border-orange-300 px-4 py-2 text-xs font-semibold text-orange-500"
                                            >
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
                                                    className="flex items-center gap-2 whitespace-nowrap border border-orange-400 px-4 py-2 text-xs font-semibold text-orange-500 hover:bg-orange-50"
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
                                                    className="flex items-center gap-2 whitespace-nowrap bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                                                >
                                                    <UserPlus size={15} />
                                                    Follow
                                                </button>
                                            )}

                                            {friendShip === "PENDING" && (
                                                <button
                                                    type="button"
                                                    onClick={()=>setConfirmationC({
                                                        title: `Cancel follow request?`,
                                                        message: `Cancel your follow request to ${profile.firstname}?`,
                                                        action: cancelFollow,
                                                    })}
                                                    disabled={actionLoading}
                                                    className="whitespace-nowrap bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                                                >
                                                    Pending
                                                </button>
                                            )}

                                            {friendShip === "PENDING_RECEIVED" && (
                                                <button
                                                    type="button"
                                                    onClick={acceptFollow}
                                                    disabled={actionLoading}
                                                    className="whitespace-nowrap bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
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
                                                        className="whitespace-nowrap bg-gray-100 px-4 py-2 text-xs font-semibold hover:bg-gray-200"
                                                    >
                                                        More
                                                    </button>

                                                    {moreOpen && (
                                                        <div className="absolute right-0 bottom-full z-20 mb-1 min-w-32 border border-gray-200 bg-white py-1 shadow-lg">
                                                            <button
                                                                type="button"
                                                                onClick={removeFollow}
                                                                disabled={actionLoading}
                                                                className="block w-full px-3 py-2 text-left text-xs hover:bg-gray-50"
                                                            >
                                                                Unfollow
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={()=> setConfirmationC({
                                                                    title: `Block User`,
                                                                    message: `Are you sure you want to block ${profile.firstname}?`,
                                                                    action: blockFriend,
                                                                })}
                                                                disabled={actionLoading}
                                                                className="block w-full px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50"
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
                                                    className="whitespace-nowrap bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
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
                    </div>

                    <Card owner={owner} title="About Me" onAction={() => openDialog("about", {about: profile.about})}>
                        <p className={`${textWrap} whitespace-pre-wrap text-sm leading-6 text-gray-600`}>{profile.about || "No information added yet."}</p>
                    </Card>

                    <Card
                        owner={owner}
                        title="Experiences"
                        add
                        onAction={() => openDialog("experience")}
                    >
                        {!experiences.length && (
                            <p className="text-sm text-gray-400">
                                No experience added yet.
                            </p>
                        )}

                        {experiences.map((item) => (
                            <div
                                key={item.id}
                                className="relative flex gap-4 border-b border-gray-100 py-5 first:pt-0 last:border-0 last:pb-0"
                            >
                                <div className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white shadow-sm">
                                    <Briefcase size={20} />
                                </div>

                                <div className="min-w-0 flex-1 pr-9">
                                    <h3 className={`${textWrap} text-sm font-semibold text-gray-800`}>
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
                                        className="absolute right-0 top-5 border border-gray-200 p-1.5 text-orange-500 hover:border-orange-300 hover:bg-orange-50"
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
                        title="Educations"
                        add
                        onAction={() => openDialog("education")}
                    >
                        {!educations.length && (
                            <p className="text-sm text-gray-400">
                                No education added yet.
                            </p>
                        )}

                        {educations.map((item) => (
                            <div
                                key={item.id}
                                className="relative flex gap-4 border-b border-gray-100 py-5 first:pt-0 last:border-0 last:pb-0"
                            >
                                <div className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center bg-[#85293b] text-white shadow-sm">
                                    <GraduationCap size={20} />
                                </div>

                                <div className="min-w-0 flex-1 pr-9">
                                    <h3 className={`${textWrap} text-sm font-semibold text-gray-800`}>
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
                                        className="absolute right-0 top-5 border border-gray-200 p-1.5 text-orange-500 hover:border-orange-300 hover:bg-orange-50"
                                        title="Edit education"
                                    >
                                        <Pencil size={13} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </Card>

                    <Card owner={owner} title="Skills" add onAction={() => openDialog("skill")}>
                        {!skills.length && <p className="text-sm text-gray-400">No skills added yet.</p>}
                        <div className="flex flex-wrap gap-2">
                            {skills.map((item) => <div key={item.id} className="flex min-w-0 max-w-full items-center gap-1">
                                <span className={`${textWrap} bg-orange-50 px-2 py-1 text-xs text-orange-500`}>{item.name}</span>
                                {owner &&
                                    <button
                                        type="button"
                                        onClick={() => openDialog("skill", item)}
                                        className={buttonStyle}
                                    >
                                        <Pencil size={13} />
                                    </button>
                                }
                            </div>)}
                        </div>
                    </Card>
                </div>

                <div className="min-w-0 space-y-5">
                    <Card owner={owner} title="Additional Details" onAction={()=> {owner && navigate("/settings")}}>
                        <div className="space-y-5 text-gray-500">
                            {profile.number &&
                                <div className="flex min-w-0 gap-3">
                                    <Phone size={15} className="shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-[10px]">
                                            Phone
                                        </p>
                                        <p className={`${textWrap} text-xs`}>
                                            {profile.number}
                                        </p>
                                    </div>
                                </div>
                            }
                            {profile.email ?
                                <div className="flex min-w-0 gap-3">
                                    <Mail size={15} className="shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-[10px]">
                                            Email
                                        </p>
                                        <p className={`${textWrap} text-xs`}>
                                            {profile.email  }
                                        </p>
                                    </div>
                                </div>
                            : <p className="text-sm text-gray-400">No email added yet.</p>}
                        </div>
                    </Card>
                </div>
            </div>
            {dialog && !confirmatioC && (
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
                                {dialog === "about" || dialogData.id ? "Edit" : "Add"} {dialog}
                            </h2>

                            <button type="button" onClick={closeDialog}>
                                <X/>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(saveData)} noValidate className="space-y-3">
                            {fields[dialog]?.map(([name, placeholder, type = "text"]) => (
                                <div key={name}>
                                    {type === "textArea" ? (
                                        <textarea
                                            {...register(name)}
                                            placeholder={placeholder}
                                            className={inputStyle}
                                            rows={4}
                                        />
                                    ) : (
                                        <input
                                            {...register(name)}
                                            type={type}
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
                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={closeDialog}
                                    className="border px-4 py-2 text-sm"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className={buttonStyle}
                                    disabled={saving}

                                >
                                    {saving ? <p>Saving...</p> : <p>Save</p>}
                                </button>
                                {dialogData.id && dialog !== "about" && (
                                    <button
                                        type="button"
                                        onClick={()=> setConfirmationC({
                                            title: `Remove ${dialog}`,
                                            message: `This ${dialog} will be renoved from you profile.`,
                                            action: removeData,
                                        })}
                                        disabled={removing}
                                        className="border border-red-300 px-4 py-2 text-sm text-red-500 disabled:opacity-50"
                                    >
                                        {removing ? "Removing..." : "Remove"}
                                    </button>
                                )}
                            </div>
                            {dialogError && <p className="mt-4 text-sm text-red-500">
                                {dialogError}
                            </p>}
                        </form>
                    </div>
                </div>
            )}
            {confirmatioC && 
                <ConfirmationDialog title={confirmatioC.title}
                                    message={confirmatioC.message}
                                    onCancel={()=>setConfirmationC(null)}
                                    onConfirm={()=>{const action = confirmatioC.action;
                                                    setConfirmationC(null);
                                                    action();
                                    }} >
                </ConfirmationDialog>}
        </div>
    );
}

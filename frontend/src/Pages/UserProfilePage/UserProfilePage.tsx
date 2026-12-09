import { useEffect, useRef, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, Link, Navigate, useParams } from "react-router-dom";
import { BACK_URL } from "../AuthPages/global.ts";
import {
    Briefcase,
    ArrowRight,
    Check,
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
    X,
    type LucideIcon,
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

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import useUserStore from "./../AuthPages/userStore.ts";
import ConfirmationDialog from "../../Components/Common/ConfirmationDialog.tsx";
import { axiosClient } from "../../network/apiClient.ts";
import { getAuthProfile } from "../../network/lib/auth.ts";
import { getErrorMessage } from "../../utils/errorMessage";
import { profileFields, profileSchemas, type ProfileDialog, type ProfileFields } from "./profileFields";
import "../AuthPages/account.css";

type Friendship = "NONE" | "PENDING" | "PENDING_RECEIVED" | "ACCEPTED" | "UNBLOCK" | "UNAVAILABLE" | "ERROR";
type ConfirmAction = { title: string; message: string; action: () => Promise<void> };

interface Profile {
    id: string;
    firstname?: string | null;
    lastname?: string | null;
    image?: string | null;
    about?: string | null;
    headline?: string | null;
    location?: string | null;
    number?: string | null;
    email: string;
}

interface Skill { id: string; name: string }
type Experience = Pick<ProfileFields, "title" | "company" | "location" | "contract" | "about" | "from" | "to"> & { id: string };
type Education = Pick<ProfileFields, "school" | "degree" | "about" | "from" | "to"> & { id: string };

interface ProfileData {
    profile: Profile;
    experiences: Experience[];
    educations: Education[];
    skills: Skill[];
    friendship: Friendship | null;
    online: boolean;
    failedSections: ("experience" | "skills" | "education")[];
}

type ProfileSectionProps = {
    sectionId: string;
    owner: boolean;
    title: string;
    add?: boolean;
    onAction: () => void;
    children: ReactNode;
    icon: LucideIcon;
    count?: number;
};

const profileSections = [
    ["about", "About me"],
    ["experience", "Experience"],
    ["education", "Education"],
    ["skills", "Skills"],
    ["contact", "Contact details"],
] as const;

const buttonStyle = "hp-icon-button";
const primaryActionStyle = "hp-primary";
const secondaryActionStyle = "hp-secondary";
const inputStyle = "hp-input w-full";
const textWrap = "min-w-0 max-w-full [overflow-wrap:anywhere]";

function Card({ sectionId, owner, title, add, onAction, children, icon: Icon, count }: ProfileSectionProps) {
    return (
        <section id={`candidate-${sectionId}`} tabIndex={-1} aria-labelledby={`profile-heading-${sectionId}`} className="min-w-0 scroll-mt-5 px-5 py-5 sm:px-6">
            <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--hp-accent-wash)] text-[var(--hp-accent-ink)]">
                        <Icon size={17} aria-hidden="true" />
                    </span>
                    <h2 id={`profile-heading-${sectionId}`} className="hp-heading text-xl">{title}</h2>
                    {count !== undefined && <span className="rounded bg-[var(--hp-canvas)] px-1.5 py-0.5 text-xs font-semibold tabular-nums text-[var(--hp-muted)]">{count}</span>}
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
function showDate(date?: string) {
    if (!date) return "Present";
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) return "Date unavailable";
    return value.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}
export default function UserProfilePage() {
    const { id } = useParams();
    const currentUserId = useUserStore((state) => state.user.id);
    const role = useUserStore((state) => state.user.role);

    if (id && currentUserId && id === currentUserId) {
        return <Navigate to="/@me/profile" replace />;
    }

    return <ProfileView key={`${currentUserId}:${role}:${id ?? ""}`} id={id} currentUserId={currentUserId} role={role} />;
}

function ProfileView({ id, currentUserId, role }: { id?: string; currentUserId: string; role: string }) {
    const owner = !id;
    const [dialog, setDialog] = useState<ProfileDialog | null>(null);
    const [dialogData, setDialogData] = useState<ProfileFields & { id?: string }>({});
    const [dialogError, setDialogError] = useState("");
    const [saving, setSaving] = useState(false);
    const [removing, setRemoving] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState("");
    const [moreOpen, setMoreOpen] = useState(false);
    const [confirmatioC, setConfirmationC] = useState<ConfirmAction | null>(null);
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const queryKey = ["profile-view", currentUserId, role, id];
    const page = useQuery<ProfileData>({
        queryKey,
        queryFn: async () => {
            const userResponse = await (id ? getUserProfileWithID({ id }) : getUserProfile());
            const user: Profile = userResponse.data;
            if (!user?.id) throw new Error("This user no longer exists.");

            const [account, experiences, skills, education, relationship, presence] = await Promise.all([
                owner ? getAuthProfile().catch(() => null) : null,
                (id ? getExperiences({ id }) : getExperiencesByUser()).catch(() => null),
                (id ? getSkills({ id }) : getSkillsByUser()).catch(() => null),
                (id ? getEducations({ id }) : getEducationsByUser()).catch(() => null),
                id && role === "USER" ? getFriendShip(user.id).then((response) => response.data).catch(() => "ERROR") : null,
                id ? axiosClient.get<boolean>(`/chat/presence/${user.id}`).then((response) => response.data).catch(() => false) : false,
            ]);

            return {
                profile: { ...user, email: owner ? account?.data?.email ?? "" : "" },
                experiences: experiences?.data ?? [],
                educations: education?.data ?? [],
                skills: skills?.data ?? [],
                friendship: relationship,
                online: presence,
                failedSections: [
                    ...(!experiences ? ["experience" as const] : []),
                    ...(!skills ? ["skills" as const] : []),
                    ...(!education ? ["education" as const] : []),
                ],
            };
        },
        retry: false,
    });
    const { register, reset, handleSubmit, formState: { errors } } = useForm<ProfileFields>({
        resolver: zodResolver(profileSchemas[dialog ?? "about"]),
        defaultValues: {},
    });
    const editDialogRef = useRef<HTMLDialogElement>(null);
    const showEditDialog = Boolean(dialog && !confirmatioC);

    useEffect(() => {
        const element = editDialogRef.current;
        if (!showEditDialog || !element) return;
        if (!element.open) element.showModal();
        return () => { if (element.open) element.close(); };
    }, [showEditDialog]);

    function updateProfile(update: (data: ProfileData) => ProfileData) {
        queryClient.setQueryData<ProfileData>(queryKey, (current) => current ? update(current) : current);
    }

    function openDialog(name: ProfileDialog, item: ProfileFields & { id?: string } = {}) {
        const data = { ...item, from: item.from?.slice(0, 10), to: item.to?.slice(0, 10) };
        setDialog(name);
        setDialogData(data);
        reset(data);
        setDialogError("");
    }

    function closeDialog() {
        setDialog(null);
    }

    if (page.isPending) {
        return (
            <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-7 sm:px-8" role="status">
                <span className="sr-only">Loading profile</span>
                <div aria-hidden="true" className="hp-panel flex items-center gap-4 p-5 motion-safe:animate-pulse">
                    <div className="size-20 shrink-0 rounded-md bg-[var(--hp-line)]" />
                    <div className="w-full space-y-3">
                        <div className="h-6 w-1/2 rounded bg-[var(--hp-line)]" />
                        <div className="h-4 w-1/3 rounded bg-[var(--hp-line)]" />
                    </div>
                </div>
                <div aria-hidden="true" className="hp-panel h-36" />
            </div>
        );
    }

    if (!page.data || page.isError) {
        return (
            <div className="hp-panel mx-auto my-7 max-w-6xl p-5 text-sm" role="alert">
                <p>{getErrorMessage(page.error, "This profile could not be loaded.")}</p>
                <button type="button" onClick={() => void page.refetch()} disabled={page.isFetching} className="hp-secondary mt-4">Try again</button>
            </div>
        );
    }

    const { profile, experiences, educations, skills, friendship, online, failedSections } = page.data;
    const image = profile.image ? `${BACK_URL}/public/${profile.image}` : "/profile.jpeg";
    const name = [profile.firstname, profile.lastname].filter(Boolean).join(" ") || "Candidate profile";
    const contactVisible = owner || Boolean(profile.number);
    const sections = [
        { section: "about", editor: "about", title: "Write your introduction", complete: Boolean(profile.about?.trim()) },
        { section: "experience", editor: "experience", title: "Add experience", complete: experiences.length > 0 },
        { section: "education", editor: "education", title: "Add education", complete: educations.length > 0 },
        { section: "skills", editor: "skill", title: "Add a skill", complete: skills.length > 0 },
    ] as const;
    const remaining = sections.filter(({ complete }) => !complete);
    const showChecklist = owner && remaining.length > 0 && failedSections.length === 0;

    async function saveData(values: ProfileFields) {
        try {
            setDialogError("")
            setSaving(true)
            if (dialog === "about") {

                const res = await updateAbout({
                    about: values.about ?? "",
                });
                if (!res.data) {
                    throw new Error("The profile don't apply the updated")
                }
                updateProfile((data) => ({ ...data, profile: { ...data.profile, about: res.data.about } }));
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

                    updateProfile((current) => ({
                        ...current,
                        experiences: current.experiences.map((item) => item.id === dialogData.id ? response.data : item),
                    }));
                } else {
                    const response = await createExperience(data);

                    updateProfile((current) => ({ ...current, experiences: [...current.experiences, response.data] }));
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

                    updateProfile((current) => ({
                        ...current,
                        educations: current.educations.map((item) => item.id === dialogData.id ? response.data : item),
                    }));
                } else {
                    const response = await createEducation(data);
                    updateProfile((current) => ({ ...current, educations: [...current.educations, response.data] }));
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

                    updateProfile((current) => ({
                        ...current,
                        skills: current.skills.map((item) => item.id === dialogData.id ? response.data : item),
                    }));
                } else {
                    const response = await createSkill(data);

                    updateProfile((current) => ({ ...current, skills: [...current.skills, response.data] }));
                }
            }
            closeDialog();
        } catch (error) {
            setDialogError(getErrorMessage(error, "The information could not be saved."));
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
                updateProfile((current) => ({
                    ...current,
                    experiences: current.experiences.filter((item) => item.id !== dialogData.id),
                }));
            }

            if (dialog === "education") {
                await removeEducation(dialogData.id);
                updateProfile((current) => ({
                    ...current,
                    educations: current.educations.filter((item) => item.id !== dialogData.id),
                }));
            }
            if (dialog === "skill") {
                await removeSkill(dialogData.id);
                updateProfile((current) => ({
                    ...current,
                    skills: current.skills.filter((item) => item.id !== dialogData.id),
                }));
            }
            closeDialog();
        } catch (error) {
            setDialogError(getErrorMessage(error, "The item could not be removed."));
        } finally {
            setRemoving(false);
        }
    }
    async function updateRelationship(action: (id: string) => Promise<unknown>, status: Friendship) {
        if (actionLoading) return;
        setActionLoading(true);
        setActionError("");
        try {
            await action(profile.id);
            updateProfile((data) => ({ ...data, friendship: status }));
            setMoreOpen(false);
        } catch (error) {
            setActionError(getErrorMessage(error, "The connection could not be updated. Please try again."));
        } finally {
            setActionLoading(false);
        }
    }

    return (
        <div className="mx-auto min-h-full w-full max-w-6xl px-4 py-7 sm:px-8 sm:py-10">
            <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-6">
                <section className="hp-account-identity relative min-w-0 lg:col-span-2">
                    <div className="px-4 py-5 min-[400px]:px-5 sm:px-7 sm:py-7 lg:px-8 lg:py-8">
                        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                            <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-5">
                                <div className="hp-account-identity-avatar relative size-16 shrink-0 rounded-2xl text-[var(--hp-accent-ink)] sm:size-24">
                                    {image ? (
                                        <>
                                            <img
                                                src={image}
                                                alt=""
                                                className="size-full rounded-[inherit] object-cover"
                                            />
                                            {!owner && (
                                                <span title={online ? "Online" : "Offline"}
                                                    className={`absolute bottom-0 right-0 size-4 rounded-full border-[3px] border-white ${online ? "bg-emerald-500" : "bg-gray-400"}`}>
                                                    <span className="sr-only">{online ? "Online" : "Offline"}</span>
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

                                <div className="min-w-0 flex-1">
                                    <h1 className={`${textWrap} hp-heading text-3xl sm:text-5xl`}>
                                        {name}
                                    </h1>
                                    <p className={`${textWrap} mt-1.5 text-sm leading-relaxed text-[var(--hp-muted)] sm:text-base`}>
                                        {profile.headline || (owner ? "Add your professional title" : "")}
                                    </p>

                                    {profile.location && (
                                        <p className="mt-2.5 flex min-w-0 items-start gap-1.5 text-sm text-[var(--hp-muted)]">
                                            <MapPin size={14} className="mt-0.5 shrink-0 text-[var(--hp-accent-ink)]" aria-hidden="true" />
                                            <span className={textWrap}>{profile.location}</span>
                                        </p>
                                    )}

                                </div>
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center justify-start gap-2 border-t border-[var(--hp-identity-line)] pt-4 xl:border-0 xl:pt-0">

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
                                            Edit profile
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        {["NONE", "PENDING", "PENDING_RECEIVED", "ACCEPTED"].includes(friendship ?? "") && (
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

                                        {friendship === "NONE" && (
                                            <button
                                                type="button"
                                                onClick={() => void updateRelationship(sendReq, "PENDING")}
                                                disabled={actionLoading}
                                                className={primaryActionStyle}
                                            >
                                                <UserPlus size={15} />
                                                Follow
                                            </button>
                                        )}

                                        {friendship === "PENDING" && (
                                            <button
                                                type="button"
                                                onClick={() => setConfirmationC({
                                                    title: `Cancel follow request?`,
                                                    message: `Cancel your follow request to ${profile.firstname}?`,
                                                    action: () => updateRelationship(unfollow, "NONE"),
                                                })}
                                                disabled={actionLoading}
                                                className={secondaryActionStyle}
                                            >
                                                Pending
                                            </button>
                                        )}

                                        {friendship === "PENDING_RECEIVED" && (
                                            <button
                                                type="button"
                                                onClick={() => void updateRelationship(accept, "ACCEPTED")}
                                                disabled={actionLoading}
                                                className={primaryActionStyle}
                                            >
                                                Accept
                                            </button>
                                        )}

                                        {friendship === "ACCEPTED" && (
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() => setMoreOpen(!moreOpen)}
                                                    disabled={actionLoading}
                                                    aria-expanded={moreOpen}
                                                    aria-controls="candidate-profile-actions"
                                                    className={secondaryActionStyle}
                                                >
                                                    More
                                                </button>

                                                {moreOpen && (
                                                    <div id="candidate-profile-actions" className="hp-panel absolute left-0 top-full z-20 mt-2 min-w-40 p-1 text-[var(--hp-ink)] shadow-lg xl:right-0 xl:left-auto" onKeyDown={(event) => {
                                                        if (event.key === "Escape") {
                                                            setMoreOpen(false);
                                                            (event.currentTarget.previousElementSibling as HTMLElement | null)?.focus();
                                                        }
                                                    }}>
                                                        <button
                                                            type="button"
                                                            onClick={() => void updateRelationship(unfollow, "NONE")}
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
                                                                action: () => updateRelationship(block, "UNBLOCK"),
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

                                        {friendship === "UNBLOCK" && (
                                            <button
                                                type="button"
                                                onClick={() => void updateRelationship(unblock, "ACCEPTED")}
                                                disabled={actionLoading}
                                                className={secondaryActionStyle}
                                            >
                                                Unblock
                                            </button>
                                        )}

                                        {actionError && <p role="alert" className="basis-full text-xs text-[var(--hp-danger)]">{actionError}</p>}
                                        {friendship === "ERROR" && (
                                            <p className="text-xs text-[var(--hp-danger)]">
                                                Could not load friendship status.
                                            </p>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                <nav aria-label="Profile sections" className="flex flex-wrap items-center gap-x-1 gap-y-0 border-b border-[var(--hp-line)] pb-2 lg:col-span-2">
                    {profileSections.filter(([section]) => section !== "contact" || contactVisible).map(([section, label]) => (
                        <a key={section} href={`#candidate-${section}`} className="inline-flex min-h-10 items-center rounded-lg px-2.5 text-sm font-semibold text-[var(--hp-muted)] hover:bg-[var(--hp-accent-wash)] hover:text-[var(--hp-accent-ink)]">
                            {label}
                        </a>
                    ))}
                </nav>
                {failedSections.length > 0 && (
                    <div className="hp-panel flex flex-wrap items-center justify-between gap-3 p-4 lg:col-span-2">
                        <p role="alert" className="text-sm text-[var(--hp-danger)]">Couldn’t load part of this profile.</p>
                        <button type="button" className="hp-secondary" disabled={page.isFetching} onClick={() => void page.refetch()}>{page.isFetching ? "Trying again…" : "Reload profile sections"}</button>
                    </div>
                )}
                <div className="hp-panel min-w-0 divide-y divide-[var(--hp-line)]">
                    <Card sectionId="about" owner={owner} title="About me" icon={UserRound} onAction={() => openDialog("about", { about: profile.about ?? "" })}>
                        <p className={`${textWrap} whitespace-pre-wrap text-sm leading-7 text-[var(--hp-muted)]`}>{profile.about || (owner ? "Introduce yourself and share what kind of work interests you." : "No introduction added yet.")}</p>
                    </Card>

                    <Card
                        owner={owner && !failedSections.includes("experience")}
                        sectionId="experience"
                        title="Experience"
                        icon={Briefcase}
                        count={experiences.length || undefined}
                        add
                        onAction={() => openDialog("experience")}
                    >
                        {failedSections.includes("experience") && <p className="text-sm text-[var(--hp-muted)]">Experience is temporarily unavailable.</p>}
                        {!experiences.length && !failedSections.includes("experience") && (
                            <p className="text-sm text-[var(--hp-muted)]">
                                No experience added yet.
                            </p>
                        )}

                        {experiences.map((item) => (
                            <div
                                key={item.id}
                                className="relative grid gap-2 border-t border-[var(--hp-line)] py-4 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,8rem)_minmax(0,1fr)] sm:gap-4"
                            >
                                <p className="text-xs font-semibold tabular-nums text-[var(--hp-muted)] sm:mt-1">
                                    {showDate(item.from)} – {showDate(item.to)}
                                </p>

                                <div className={`min-w-0 flex-1 ${owner ? "pr-9" : ""}`}>
                                    <h3 className={`${textWrap} text-sm font-bold text-gray-800`}>
                                        {item.title}
                                    </h3>

                                    <p className={`${textWrap} mt-1 text-sm text-[var(--hp-muted)]`}>
                                        {item.company}

                                        {item.contract && (
                                            <span> · {item.contract.toUpperCase()}</span>
                                        )}
                                    </p>

                                    {item.location && (
                                        <p className="mt-1 flex min-w-0 items-start gap-1 text-sm text-[var(--hp-muted)]">
                                            <MapPin size={12} className="mt-0.5 shrink-0" />
                                            <span className={textWrap}>{item.location}</span>
                                        </p>
                                    )}

                                    {item.about && (
                                        <p className={`${textWrap} mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--hp-muted)]`}>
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
                        owner={owner && !failedSections.includes("education")}
                        sectionId="education"
                        title="Education"
                        icon={GraduationCap}
                        count={educations.length || undefined}
                        add
                        onAction={() => openDialog("education")}
                    >
                        {failedSections.includes("education") && <p className="text-sm text-[var(--hp-muted)]">Education is temporarily unavailable.</p>}
                        {!educations.length && !failedSections.includes("education") && (
                            <p className="text-sm text-[var(--hp-muted)]">
                                No education added yet.
                            </p>
                        )}

                        {educations.map((item) => (
                            <div
                                key={item.id}
                                className="relative grid gap-2 border-t border-[var(--hp-line)] py-4 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,8rem)_minmax(0,1fr)] sm:gap-4"
                            >
                                <p className="text-xs font-semibold tabular-nums text-[var(--hp-muted)] sm:mt-1">
                                    {showDate(item.from)} – {showDate(item.to)}
                                </p>

                                <div className={`min-w-0 flex-1 ${owner ? "pr-9" : ""}`}>
                                    <h3 className={`${textWrap} text-sm font-bold text-gray-800`}>
                                        {item.school}
                                    </h3>

                                    <p className={`${textWrap} mt-1 text-sm text-[var(--hp-muted)]`}>
                                        {item.degree}
                                    </p>

                                    {item.about && (
                                        <p className={`${textWrap} mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--hp-muted)]`}>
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

                    <Card sectionId="skills" owner={owner && !failedSections.includes("skills")} title="Skills" icon={Sparkles} count={skills.length || undefined} add onAction={() => openDialog("skill")}>
                        {failedSections.includes("skills") && <p className="text-sm text-[var(--hp-muted)]">Skills are temporarily unavailable.</p>}
                        {!skills.length && !failedSections.includes("skills") && <p className="text-sm text-[var(--hp-muted)]">No skills added yet.</p>}
                        <div className="flex flex-wrap gap-2">
                            {skills.map((item) => <div key={item.id} className={`flex min-w-0 max-w-full items-center gap-2 rounded-md border border-[var(--hp-line)] bg-[var(--hp-canvas)] py-1.5 pl-3 ${owner ? "pr-1.5" : "pr-3"}`}>
                                <span className={`${textWrap} text-xs font-medium text-gray-700`}>{item.name}</span>
                                {owner &&
                                    <button
                                        type="button"
                                        onClick={() => openDialog("skill", item)}
                                        className="hp-icon-button size-8 shrink-0 text-[var(--hp-accent-ink)]"
                                        aria-label={`Edit ${item.name}`}
                                    >
                                        <Pencil size={13} />
                                    </button>
                                }
                            </div>)}
                        </div>
                    </Card>
                </div>

                {(contactVisible || showChecklist) && <aside className="hp-panel min-w-0 divide-y divide-[var(--hp-line)] lg:sticky lg:top-6">
                    {contactVisible && <Card sectionId="contact" owner={owner} title="Contact details" icon={Mail} onAction={() => navigate("/settings")}>
                        <div className="space-y-5 text-[var(--hp-muted)]">
                            {profile.number &&
                                <div className="flex min-w-0 items-start gap-3">
                                    <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[var(--hp-canvas)]"><Phone size={15} aria-hidden="true" /></span>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold">
                                            Phone
                                        </p>
                                        <a href={`tel:${profile.number}`} className={`${textWrap} mt-1 inline-block text-sm font-medium text-[var(--hp-ink)] hover:underline`}>
                                            {profile.number}
                                        </a>
                                    </div>
                                </div>
                            }
                            {owner && (profile.email ?
                                <div className="flex min-w-0 items-start gap-3">
                                    <span className="grid size-9 shrink-0 place-items-center rounded-md bg-[var(--hp-canvas)]"><Mail size={15} aria-hidden="true" /></span>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold">
                                            Email
                                        </p>
                                        <p className={`${textWrap} mt-1 text-sm font-medium text-[var(--hp-ink)]`}>
                                            {profile.email}
                                        </p>
                                    </div>
                                </div>
                                : <p className="text-sm">Email unavailable.</p>)}
                        </div>
                    </Card>}
                    {showChecklist && <section className="px-5 py-5 sm:px-6" aria-labelledby="profile-checklist">
                        <h2 id="profile-checklist" className="hp-heading text-lg">Build your profile</h2>
                        <ul className="mt-2">
                            {sections.map(({ section, title, editor, complete }) => (
                                <li key={section} className="border-b border-[var(--hp-line)] last:border-b-0">
                                    {complete ? <p className="flex min-h-10 items-center gap-2 py-1.5 text-sm text-[var(--hp-muted)]">
                                        <Check size={16} aria-hidden="true" className="shrink-0 text-[var(--hp-positive)]" />{section === "about" ? "Introduction added" : `${section[0].toUpperCase()}${section.slice(1)} added`}
                                    </p> : <button type="button" onClick={() => openDialog(editor)} className="flex min-h-10 w-full items-center justify-between gap-2 py-1.5 text-left text-sm font-semibold text-[var(--hp-accent-ink)] hover:underline">
                                        {title}<ArrowRight size={15} aria-hidden="true" className="shrink-0" />
                                    </button>}
                                </li>
                            ))}
                        </ul>
                    </section>}
                </aside>}
            </div>
            {showEditDialog && dialog && (
                <dialog
                    ref={editDialogRef}
                    aria-labelledby="profile-edit-title"
                    onCancel={(event) => { event.preventDefault(); closeDialog(); }}
                    onClick={(event) => { if (event.target === event.currentTarget) closeDialog(); }}
                    className="hp-panel fixed inset-0 m-auto max-h-[calc(100dvh_-_1.5rem)] w-[calc(100%_-_1.5rem)] max-w-lg overflow-y-auto p-0 text-[var(--hp-ink)] backdrop:bg-[#19262c]/55"
                >
                    <div className="p-5 sm:p-6">
                        <div className="mb-6 flex items-center justify-between gap-4 border-b border-gray-100 pb-5">
                            <h2 id="profile-edit-title" className="hp-heading text-xl capitalize">
                                {dialog === "about" || dialogData.id ? "Edit" : "Add"} {dialog}
                            </h2>

                            <button type="button" onClick={closeDialog} className={buttonStyle} aria-label="Close dialog">
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit(saveData)} noValidate className="space-y-4">
                            {profileFields[dialog].map(([name, placeholder, type = "text"]) => (
                                <div key={name}>
                                    <label htmlFor={`profile-${dialog}-${name}`} className="mb-1.5 block text-xs font-semibold text-gray-600">{placeholder}</label>
                                    {type === "textArea" ? (
                                        <textarea
                                            {...register(name)}
                                            id={`profile-${dialog}-${name}`}
                                            placeholder={placeholder}
                                            aria-invalid={Boolean(errors[name])}
                                            aria-describedby={errors[name] ? `profile-error-${name}` : undefined}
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
                                            aria-invalid={Boolean(errors[name])}
                                            aria-describedby={errors[name] ? `profile-error-${name}` : undefined}
                                            className={inputStyle}
                                        />
                                    )}

                                    {errors[name] && (
                                        <p id={`profile-error-${name}`} className="mt-1 text-xs text-red-700">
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
                                    {saving ? "Saving…" : "Save"}
                                </button>
                                {dialogData.id && dialog !== "about" && (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmationC({
                                            title: `Remove ${dialog}`,
                                            message: `This ${dialog} will be removed from your profile.`,
                                            action: removeData,
                                        })}
                                        disabled={removing}
                                        className="inline-flex min-h-10 items-center justify-center rounded-none border border-red-100 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {removing ? "Removing..." : "Remove"}
                                    </button>
                                )}
                            </div>
                            {dialogError && <p className="mt-4 rounded-md border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm leading-5 text-rose-800" role="alert">
                                {dialogError}
                            </p>}
                        </form>
                    </div>
                </dialog>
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

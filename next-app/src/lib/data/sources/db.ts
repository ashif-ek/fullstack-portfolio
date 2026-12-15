import prisma from '../../prisma';
import { Settings, Project, AboutData, Profile, Skill, Blog, Message, Certificate, Tool, Service } from '../types';
import { normalize, normalizeList } from '../normalizer';
import { SettingsSchema, ProjectSchema, AboutSchema, ProfileSchema, SkillSchema, BlogSchema, MessageSchema, CertificateSchema, ToolSchema } from '../types';

export const dbSource = {
  getSettings: async (): Promise<Settings> => {
    const data = await prisma.siteSettings.findFirst();
    if (!data) return normalize(SettingsSchema, {}, 'DB');
    
    // Sanitize any malicious injected onion URLs
    const isMaliciousUrl = (val?: string) => val && (val.includes('.onion') || val.includes('http://4ujyoil7'));
    const safeTitle = isMaliciousUrl(data.site_title) ? 'Ashif E.K | Full-Stack Engineer' : (data.site_title || 'Ashif E.K | Full-Stack Engineer');
    const safeWelcome = isMaliciousUrl(data.welcome_message) ? '' : (data.welcome_message || '');

    return normalize(SettingsSchema, {
      siteTitle: safeTitle,
      showHero: data.show_hero,
      showAbout: data.show_about,
      showServices: data.show_services,
      showBlog: data.show_blog,
      showSkills: data.show_skills,
      showProjects: data.show_projects,
      showCertificates: data.show_certificates,
      showGithubActivity: data.show_github_activity,
      showBuildJourney: data.show_build_journey,
      showRecruiterCta: data.show_recruiter_cta,
      showContacts: data.show_contacts,
      maintenanceMode: false, // Ensure public site never stays locked in maintenance
      welcomeMessage: safeWelcome,
    }, 'DB');
  },
  
  getProjects: async (): Promise<Project[]> => {
    const data = await prisma.project.findMany({
      orderBy: { order: 'asc' }
    });
    // If DB has projects, return normalized list. If empty, fallback to mockSource
    if (data && data.length > 0) {
      return normalizeList(ProjectSchema, data, 'DB');
    }
    const { projects } = await import('../../../data/mockData');
    return normalizeList(ProjectSchema, projects, 'MOCK');
  },

  getAbout: async (): Promise<AboutData> => {
    const [profileRes, projRes, certRes, skillRes] = await Promise.allSettled([
      prisma.profile.findFirst(),
      prisma.project.count(),
      prisma.certificate.count(),
      prisma.skill.count(),
    ]);
    const { about: mockAbout } = await import('../../../data/mockData');
    const fallbackStats = mockAbout[0]?.stats ?? { projects: 12, certificates: 10, technologies: 15 };
    const data = profileRes.status === 'fulfilled' ? profileRes.value : null;
    const projectCount = projRes.status === 'fulfilled' ? projRes.value : 0;
    const certCount = certRes.status === 'fulfilled' ? certRes.value : 0;
    const skillCount = skillRes.status === 'fulfilled' ? skillRes.value : 0;

    if (!data) return normalize(AboutSchema, mockAbout[0] ?? {}, 'MOCK');
    return normalize(AboutSchema, {
      id: String(data.id),
      avatar: data.avatar,
      introduction: data.introduction,
      experience: data.experience,
      philosophy: data.philosophy,
      stats: {
        projects: projectCount > 0 ? projectCount : fallbackStats.projects,
        certificates: certCount > 0 ? certCount : fallbackStats.certificates,
        technologies: skillCount > 0 ? skillCount : fallbackStats.technologies,
      }
    }, 'DB');
  },

  getProfile: async (): Promise<Profile> => {
    const data = await prisma.profile.findFirst({
      include: { social_links: true }
    });
    if (!data) return normalize(ProfileSchema, {}, 'DB');
    return normalize(ProfileSchema, {
        ...data,
        socialLinks: data.social_links
    }, 'DB');
  },

  getSkills: async (): Promise<Skill[]> => {
    const data = await prisma.skill.findMany({
      orderBy: { order: 'asc' }
    });
    if (data && data.length > 0) {
      return normalizeList(SkillSchema, data, 'DB');
    }
    const { skills } = await import('../../../data/mockData');
    return normalizeList(SkillSchema, skills, 'MOCK');
  },

  getBlogs: async (): Promise<Blog[]> => {
    try {
      const data = await prisma.blog.findMany({
        orderBy: { date: 'desc' }
      });
      if (data && data.length > 0) {
        return normalizeList(BlogSchema, data, 'DB');
      }
    } catch {}
    const { blogs } = await import('../../../data/mockData');
    return normalizeList(BlogSchema, blogs, 'MOCK');
  },

  getTools: async (): Promise<Tool[]> => {
    try {
      const data = await prisma.tool.findMany({
        orderBy: { order: 'asc' }
      });
      if (data && data.length > 0) {
        return normalizeList(ToolSchema, data, 'DB');
      }
    } catch {}
    const { tools } = await import('../../../data/mockData');
    return normalizeList(ToolSchema, tools, 'MOCK');
  },

  getServices: async (): Promise<Service[]> => {
    try {
      const data = await prisma.service.findMany({ orderBy: { order: 'asc' } });
      if (data && data.length > 0) {
        return data as unknown as Service[];
      }
    } catch {}
    const { services } = await import('../../../data/mockData');
    return services;
  },

  getCertificates: async (): Promise<Certificate[]> => {
    const data = await prisma.certificate.findMany({
      orderBy: { order: 'asc' }
    });
    if (data && data.length > 0) {
      return normalizeList(CertificateSchema, data, 'DB');
    }
    const { certificates } = await import('../../../data/mockData');
    return normalizeList(CertificateSchema, certificates, 'MOCK');
  },

  getMessages: async (): Promise<Message[]> => {
    const data = await prisma.message.findMany({
      orderBy: { date: 'desc' }
    });
    return normalizeList(MessageSchema, data, 'DB');
  },

  getLocations: async () => [],
  getVisitors: async () => {
    const data = await prisma.visitorCount.findFirst();
    return data || { total_visitors: 0 };
  }
};

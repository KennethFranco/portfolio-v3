import { getProfile } from "@/lib/profile";

describe("Profile Loader", () => {
  it("returns typed profile with personal, experience, and skills data", () => {
    const profile = getProfile();
    expect(profile.personal.name).toBe("Kenneth Franco");
    expect(profile.experience.length).toBeGreaterThan(0);
    expect(profile.skills.length).toBeGreaterThan(0);
    expect(profile.projects.length).toBeGreaterThan(0);
  });
});

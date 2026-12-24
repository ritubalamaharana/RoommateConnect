const homes = {
  seeker: "/dashboard",
  owner: "/owner",
  admin: "/admin",
};

export const homeFor = (category) => homes[category] || "/dashboard";
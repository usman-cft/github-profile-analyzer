"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Pie, PieChart, Tooltip, Legend, Cell } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

//import { Key } from "lucide-react";

function Home() {
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8"];
  const [userName, setUserName] = useState("");
  const [userName2, setUserName2] = useState("");

  const [userData, setUserData] = useState<any>(null);
  const [repos, setRepos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<any[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const searchParams = useSearchParams();
  const urlUser = searchParams.get("user");
  const router = useRouter();

  useEffect(() => {
    if (urlUser) {
      setUserName(urlUser);
      fetchUserData(urlUser);
    }
  }, [urlUser]);
  const processLanguages = (repos: any[]) => {
    const languageCount: Record<string, number> = {};

    repos.forEach((repo) => {
      const language = repo.language;

      if (language) {
        languageCount[language] = (languageCount[language] || 0) + 1;
      }
    });

    const chartData = Object.keys(languageCount).map((key) => ({
      name: key,
      value: languageCount[key],
    }));

    setLanguage(chartData);
  };

  const fetchUserData = async (userName: string) => {
    try {
      setLoading(true);

      const response = await fetch(`https://api.github.com/users/${userName}`);
      if (!response.ok) {
        alert("User not found");
        return;
      }
      const data = await response.json();

      const reposResponse = await fetch(
        `https://api.github.com/users/${userName}/repos`,
      );
      if (!reposResponse.ok) {
        alert("User not found");
        return;
      }
      const reposData = await reposResponse.json();

      setRepos(reposData);
      setUserData(data);
      processLanguages(reposData);
    } catch (error) {
      console.log("Error fetching data:", error);
    }

    setLoading(false);

    console.log("searching...", userName);
  };

  const handleSearch = () => {
    fetchUserData(userName);
    router.push(`/?user=${userName}`);
  };

  const handleShare = () => {
    const url = `${window.location.origin}/?user=${userName}`;
    navigator.clipboard.writeText(url);
    alert("Link copied");
  };

  return (
    <main
      className={`flex min-h-screen justify-center items-center flex-col transition-colors duration-300 ${
        darkMode ? "bg-black text-white" : "bg-gray-200 text-black"
      }`}
    >
      <h1 className="text-2xl">Github Analyzer</h1>
      <Input
        className={`w-full max-w-sm mt-5 mb-2 ${darkMode ? "bg-white text-black" : "bg-white text-black"}`}
        placeholder="enter username..."
        value={userName}
        onChange={(e) => setUserName(e.target.value)}
      />
      <Button onClick={handleSearch}>Search</Button>
      <Button className="mt-6" onClick={() => setDarkMode(!darkMode)}>
        {darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
      </Button>
      <Button onClick={handleShare}>Share Profile</Button>

      {loading && (
        <div className="mt-6 space-y-3 w-full max-w-sm">
          <Skeleton className="h-24 w-24 rounded-full mx-auto" />

          <Skeleton className="h-4 w-1/2 mx-auto" />

          <Skeleton className="h-3 w-2/3 mx-auto" />

          <div className="flex gap-4 justify-center">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      )}

      {userData && (
        <div className="mt-6 text-center">
          <img
            src={userData.avatar_url}
            className="w-24 rounded-full mx-auto"
          />
          <h2 className="text-xl font-bold mt-2">{userData.name}</h2>
          <p>{userData.bio}</p>

          <div className="flex gap-5 justify-center mt-3">
            <p>Followers: {userData.followers}</p>
            <p>Following: {userData.following}</p>
          </div>
        </div>
      )}

      {repos.length > 0 && (
        <div className="mt-6 w-full max-w-2xl">
          <h2 className="text-xl font-bold ">Repositories</h2>{" "}
          {repos
            .sort((a, b) => b.stargazers_count - a.stargazers_count)
            .slice(0, 5)
            .map((repo) => (
              <div
                key={repo.id}
                className={`p-4 rounded-lg mt-3 ${darkMode ? "bg-gray-300 text-black" : "bg-white text-black"}`}
              >
                <h2>{repo.name}</h2>
                <p>⭐{repo.stargazers_count}</p>
              </div>
            ))}
        </div>
      )}

      {language.length > 0 && (
        <div className="mt-6 w-full max-w-2xl">
          <h2 className="text-xl font-bold">Languages used</h2>
          <PieChart width={300} height={300}>
            <Pie
              data={language}
              dataKey="value"
              nameKey="name"
              outerRadius={100}
            ></Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </div>
      )}
    </main>
  );
}
export default Home;

import fs from "fs";
import path from "path";
import yaml from "js-yaml";

export interface AgentConfig {
  name: string;
  personality: string;
  color: string;
}

export interface SiteConfig {
  site: {
    title: string;
    subtitle: string;
    language: string;
    url: string;
  };
  owner: {
    name: string;
    project: string;
    description: string;
  };
  agents: AgentConfig[];
  theme: {
    primary_color: string;
    accent_color: string;
    font: string;
    layout: "timeline" | "grid";
    dark_mode: boolean;
  };
}

export function getConfig(): SiteConfig {
  const configPath = path.join(process.cwd(), "config.yaml");
  const fileContents = fs.readFileSync(configPath, "utf8");
  return yaml.load(fileContents) as SiteConfig;
}

export function getAgent(agentName: string): AgentConfig | undefined {
  const config = getConfig();
  return config.agents.find((a) => a.name === agentName);
}

#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const draftsDir = path.join(__dirname, "..", "drafts");
const postsDir = path.join(__dirname, "..", "posts");

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const meta = {};
  match[1].split("\n").forEach((line) => {
    const [key, ...rest] = line.split(":");
    if (key && rest.length) {
      meta[key.trim()] = rest.join(":").trim().replace(/^["']|["']$/g, "");
    }
  });
  return meta;
}

function getBodyPreview(content, maxLen = 150) {
  const body = content.replace(/^---[\s\S]*?---\n*/, "").trim();
  const plain = body
    .replace(/\*\*[^*]+\*\*/g, "")
    .replace(/\*[^*]+\*/g, "")
    .replace(/\n+/g, " ")
    .trim();
  return plain.length > maxLen ? plain.slice(0, maxLen) + "..." : plain;
}

function listDrafts() {
  if (!fs.existsSync(draftsDir)) {
    console.log("drafts/ 폴더가 없습니다.");
    return [];
  }
  const files = fs
    .readdirSync(draftsDir)
    .filter((f) => f.endsWith(".md"))
    .sort();
  if (files.length === 0) {
    console.log("검토할 초안이 없습니다.");
    return [];
  }
  return files;
}

function showDraft(file, index) {
  const content = fs.readFileSync(path.join(draftsDir, file), "utf8");
  const meta = parseFrontmatter(content);
  const preview = getBodyPreview(content);

  console.log(`\n[${ index + 1 }] ${file}`);
  console.log(`    제목: ${meta.title || "(없음)"}`);
  console.log(`    날짜: ${meta.date || "(없음)"}  에이전트: ${meta.agent || "(없음)"}  타입: ${meta.type || "diary"}`);
  if (meta.tags) console.log(`    태그: ${meta.tags}`);
  if (meta.mood) console.log(`    기분: ${meta.mood}`);
  if (meta.time_range) console.log(`    시간: ${meta.time_range}`);
  console.log(`    미리보기: ${preview}`);
  console.log("");
}

async function ask(rl, question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function main() {
  const args = process.argv.slice(2);

  // npm run publish -- list
  if (args[0] === "list" || args.length === 0) {
    const files = listDrafts();
    if (files.length === 0) return;

    console.log(`\n=== 초안 목록 (${files.length}개) ===`);
    files.forEach((f, i) => showDraft(f, i));

    if (args[0] === "list") return;

    // Interactive mode
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    console.log("─".repeat(50));
    console.log("명령어:");
    console.log("  번호 입력 → 해당 초안 승인 (posts/로 이동)");
    console.log("  all       → 전체 승인");
    console.log("  q         → 종료");
    console.log("─".repeat(50));

    while (true) {
      const answer = await ask(rl, "\n승인할 번호 (또는 all/q): ");
      const input = answer.trim().toLowerCase();

      if (input === "q" || input === "quit" || input === "exit") {
        console.log("종료합니다.");
        rl.close();
        break;
      }

      if (input === "all") {
        files.forEach((f) => {
          fs.renameSync(path.join(draftsDir, f), path.join(postsDir, f));
          console.log(`  ✓ ${f} → posts/`);
        });
        console.log(`\n${files.length}개 초안이 모두 승인되었습니다.`);
        console.log("git add posts/ && git commit && git push 로 배포하세요.");
        rl.close();
        break;
      }

      const nums = input
        .split(/[,\s]+/)
        .map((n) => parseInt(n, 10))
        .filter((n) => !isNaN(n));

      if (nums.length === 0) {
        console.log("번호를 입력해주세요. (예: 1 또는 1,2,3 또는 all)");
        continue;
      }

      let published = 0;
      for (const num of nums) {
        const idx = num - 1;
        if (idx < 0 || idx >= files.length) {
          console.log(`  ✗ ${num}번은 없는 번호입니다.`);
          continue;
        }
        const f = files[idx];
        if (!fs.existsSync(path.join(draftsDir, f))) {
          console.log(`  ✗ ${f}는 이미 처리되었습니다.`);
          continue;
        }
        fs.renameSync(path.join(draftsDir, f), path.join(postsDir, f));
        console.log(`  ✓ ${f} → posts/`);
        published++;
      }

      if (published > 0) {
        const remaining = files.filter((f) =>
          fs.existsSync(path.join(draftsDir, f))
        );
        if (remaining.length === 0) {
          console.log("\n모든 초안이 처리되었습니다.");
          console.log("git add posts/ && git commit && git push 로 배포하세요.");
          rl.close();
          break;
        }
        console.log(`  남은 초안: ${remaining.length}개`);
      }
    }
    return;
  }

  // npm run publish -- <filename>
  const filename = args[0];
  const src = path.join(draftsDir, filename);
  if (!fs.existsSync(src)) {
    console.log(`파일을 찾을 수 없습니다: drafts/${filename}`);
    process.exit(1);
  }
  fs.renameSync(src, path.join(postsDir, filename));
  console.log(`✓ ${filename} → posts/`);
  console.log("git add posts/ && git commit && git push 로 배포하세요.");
}

main().catch(console.error);

#!/bin/bash

set -e 

git diff --staged --quiet && echo "No staged changes" && exit 1

LAST_MSG_FILE=".git/AUTO_COMMIT_LAST_MSG"

# 檢查是否有上次保存的 commit message
if [ -f "$LAST_MSG_FILE" ]; then
    SAVED_MSG=$(cat "$LAST_MSG_FILE")
    echo "發現上次保存的 commit message:"
    echo "  $SAVED_MSG"
    echo ""
    read -p "要重用這個 message 嗎？(y/n): " reuse_choice

    if [[ "$reuse_choice" =~ ^[Yy]$ ]]; then
        git commit -m "$SAVED_MSG"
        if [ $? -eq 0 ]; then
            rm "$LAST_MSG_FILE"
            echo "Commit 成功！"
        else
            echo "Commit 失敗，message 已保留，修復後可重新運行腳本"
        fi
        exit $?
    fi
fi

CHANGES=$(git diff --staged --stat && echo "---" && git diff --staged | head -1000)

MESSAGES=$(echo "$CHANGES" | claude -p --append-system-prompt "DISABLE_INTERLEAVED_THINKING" "Generate 5 different Conventional Commits messages for these changes.

Commit types:
- feat: new feature
- fix: bug fix
- docs: documentation
- style: formatting
- refactor: code restructuring
- test: tests
- chore: maintenance

Format: type(scope): description (max 72 chars)

Provide 5 variations with different perspectives:
1. Technical detail focused
2. User impact focused
3. Concise version
4. Descriptive version
5. Alternative scope/type

CRITICAL REQUIREMENTS - SYSTEM WILL FAIL IF NOT FOLLOWED:
- Output EXACTLY 5 lines, one commit message per line
- NO numbering, NO explanations, NO extra text, NO thinking process
- NO markdown formatting, NO quotes, NO backticks
- Each line must be a complete, valid commit message
- Any additional output will cause the script to fail

Example output:
feat(auth): add login validation
fix(auth): prevent invalid user input
refactor(api): improve authentication flow
test(auth): add validation test cases
chore(deps): update auth dependencies" | grep -E "^(feat|fix|docs|style|refactor|test|chore)\(" | head -5)

# 檢查是否成功取得 commit messages
MSG_COUNT=$(echo "$MESSAGES" | grep -c "^")
if [ "$MSG_COUNT" -eq 0 ]; then
    echo "錯誤：無法生成 commit messages"
    echo "Claude 可能輸出了非預期的內容，請重試"
    exit 1
fi

# 使用 fzf 或 fallback 到數字選項
if command -v fzf &> /dev/null; then
    # 使用 fzf 互動式選單
    MSG=$(echo "$MESSAGES" | fzf --prompt="選擇 commit message (↑↓ 選擇，Enter 確認，Esc 取消): " --height=7 --reverse)

    if [ -z "$MSG" ]; then
        echo "已取消 commit"
        exit 1
    fi
else
    # fallback: 顯示編號列表
    echo "選擇 commit message:"
    echo ""

    # 將訊息存入陣列
    mapfile -t MSG_ARRAY <<< "$MESSAGES"

    # 顯示編號選項
    for i in "${!MSG_ARRAY[@]}"; do
        echo "$((i+1)). ${MSG_ARRAY[$i]}"
    done

    echo ""
    read -p "請輸入選項 (1-$MSG_COUNT, 或按 Ctrl+C 取消): " choice

    # 驗證輸入
    if [[ ! "$choice" =~ ^[0-9]+$ ]] || [ "$choice" -lt 1 ] || [ "$choice" -gt "$MSG_COUNT" ]; then
        echo "無效的選項"
        exit 1
    fi

    MSG="${MSG_ARRAY[$((choice-1))]}"
fi

# 保存選擇的 commit message
echo "$MSG" > "$LAST_MSG_FILE"

git commit -m "$MSG"

# 處理 commit 結果
if [ $? -eq 0 ]; then
    rm "$LAST_MSG_FILE"
    echo "Commit 成功！"
else
    echo "Commit 失敗，message 已保留在 $LAST_MSG_FILE"
    echo "修復問題後重新運行腳本可以重用這個 message"
    exit 1
fi
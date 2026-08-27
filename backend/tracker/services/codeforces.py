from datetime import datetime, timezone

import requests

CF_API_URL = "https://codeforces.com/api/user.status"


class CodeforcesError(Exception):
    pass


def fetch_solved_problems(handle):
    """Fetch a Codeforces user's accepted submissions and dedupe to first solve per problem."""
    try:
        resp = requests.get(CF_API_URL, params={"handle": handle}, timeout=15)
        data = resp.json()
    except (requests.RequestException, ValueError) as exc:
        raise CodeforcesError("Could not reach the Codeforces API") from exc

    if data.get("status") != "OK":
        raise CodeforcesError(data.get("comment", "Unknown Codeforces API error"))

    earliest = {}
    for submission in data["result"]:
        if submission.get("verdict") != "OK":
            continue
        problem = submission["problem"]
        if "contestId" not in problem or "index" not in problem:
            continue
        pid = f'{problem["contestId"]}{problem["index"]}'
        ts = submission["creationTimeSeconds"]
        if pid not in earliest or ts < earliest[pid]["ts"]:
            earliest[pid] = {"ts": ts, "problem": problem}

    solved = []
    for pid, info in earliest.items():
        problem = info["problem"]
        solved.append(
            {
                "problem_id": pid,
                "name": problem.get("name", ""),
                "rating": problem.get("rating"),
                "tags": problem.get("tags", []),
                "url": f'https://codeforces.com/problemset/problem/{problem["contestId"]}/{problem["index"]}',
                "solved_at": datetime.fromtimestamp(info["ts"], tz=timezone.utc),
            }
        )
    return solved

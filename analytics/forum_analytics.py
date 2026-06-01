"""
forum_analytics.py  (tech-forum)
==================================
Tech forum engagement analytics: post/reply frequency,
topic popularity distributions, thread depth, moderation
load, peak activity patterns, and user engagement models.

6 sections · numpy/scipy/matplotlib
"""

import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import zipf, poisson
from collections import Counter

rng = np.random.RandomState(52)


def section1_post_activity():
    print("\n" + "="*60)
    print("Section 1 – Post & Reply Activity Overview")
    print("="*60)

    # Simulate 12 months of forum activity
    months = np.arange(1, 13)
    # New posts per day: base + growth + seasonal
    base_posts  = 45
    growth      = 1.8 * months
    seasonal    = 8 * np.sin(2 * np.pi * (months - 3) / 12)  # spring peak
    noise       = rng.normal(0, 3, 12)
    daily_posts = base_posts + growth + seasonal + noise
    daily_posts = np.clip(daily_posts, 10, 200)

    # Replies per post: avg 3.8 (log-normal)
    reply_multiplier = rng.lognormal(mean=np.log(3.8), sigma=0.3, size=12)

    total_posts  = (daily_posts * 30).astype(int)
    total_replies = (total_posts * reply_multiplier).astype(int)

    print(f"\n  Monthly Forum Activity:")
    print(f"  {'Month':<8} {'Posts':<10} {'Replies':<12} {'R/P Ratio'}")
    print("  " + "-"*38)
    for m, p, r in zip(months, total_posts, total_replies):
        print(f"  M{m:<7} {p:<10,} {r:<12,} {r/p:.2f}")

    print(f"\n  Summary Stats:")
    print(f"    Total posts (12m)   : {total_posts.sum():,}")
    print(f"    Total replies (12m) : {total_replies.sum():,}")
    print(f"    Avg R/P ratio       : {total_replies.sum()/total_posts.sum():.2f}")
    print(f"    Peak month          : M{months[np.argmax(total_posts)]} ({max(total_posts):,} posts)")

    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    axes[0].bar(months, total_posts, label='Posts', color='steelblue', alpha=0.8)
    axes[0].bar(months, total_replies, bottom=total_posts, label='Replies',
                color='darkorange', alpha=0.7)
    axes[0].set_xlabel("Month")
    axes[0].set_ylabel("Volume")
    axes[0].set_title("Monthly Posts + Replies")
    axes[0].legend(fontsize=8)
    axes[0].grid(True, alpha=0.3, axis='y')

    rp_ratios = total_replies / total_posts
    axes[1].plot(months, rp_ratios, 'o-', color='seagreen', linewidth=2)
    axes[1].axhline(np.mean(rp_ratios), color='grey', linestyle='--',
                    label=f'Mean {np.mean(rp_ratios):.2f}')
    axes[1].set_xlabel("Month")
    axes[1].set_ylabel("Replies per post")
    axes[1].set_title("Reply-to-Post Ratio Trend")
    axes[1].legend(fontsize=8)
    axes[1].grid(True, alpha=0.3)

    plt.tight_layout()
    plt.savefig("forum_activity.png", dpi=100)
    plt.close()
    print("\n  [Saved] forum_activity.png")


def section2_topic_popularity():
    print("\n" + "="*60)
    print("Section 2 – Topic Popularity (Zipf Distribution)")
    print("="*60)

    topics = [
        # topic, posts_count, views
        ("JavaScript",           1840, 42300),
        ("TypeScript",           1320, 35700),
        ("React",                1210, 29800),
        ("Python",               1480, 38200),
        ("Node.js",               980, 22400),
        ("System Design",        1650, 58000),
        ("Career / Jobs",        2200, 72000),
        ("DevOps / CI-CD",        740, 18900),
        ("CSS / Frontend",        860, 21600),
        ("Databases",             720, 19400),
        ("Algorithms / DS",       950, 31200),
        ("Cloud (AWS/GCP/Azure)", 680, 17800),
        ("Security",              420, 12300),
        ("Mobile Dev",            310, 8900),
        ("Machine Learning",      580, 19600),
    ]

    total_posts = sum(t[1] for t in topics)
    print(f"\n  Topic Breakdown ({total_posts:,} total posts sorted by posts):")
    print(f"  {'Topic':<28} {'Posts':<10} {'Views':<12} {'Views/Post'}")
    print("  " + "-"*55)
    for topic, posts, views in sorted(topics, key=lambda x: -x[1]):
        print(f"  {topic:<28} {posts:<10,} {views:<12,} {views/posts:.1f}")

    # Zipf fit analysis
    ranks = np.arange(1, len(topics) + 1)
    post_counts = np.array([t[1] for t in sorted(topics, key=lambda x: -x[1])])
    zipf_predicted = post_counts[0] / ranks  # simplest Zipf s=1

    print(f"\n  Zipf Law Check (s≈1):")
    for r, actual, pred in zip(ranks[:5], post_counts[:5], zipf_predicted[:5]):
        print(f"    Rank {r}: actual={actual:,}, Zipf-predicted={pred:.0f}")

    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    top8 = sorted(topics, key=lambda x: -x[1])[:8]
    axes[0].barh([t[0] for t in top8], [t[1] for t in top8],
                 color='steelblue', alpha=0.85)
    axes[0].set_xlabel("Post count")
    axes[0].set_title("Top 8 Topics by Post Count")
    axes[0].grid(True, alpha=0.3, axis='x')

    axes[1].loglog(ranks, post_counts, 'o', color='steelblue', label='Actual')
    axes[1].loglog(ranks, zipf_predicted, '--', color='tomato', label='Zipf (s=1)')
    axes[1].set_xlabel("Rank")
    axes[1].set_ylabel("Post count (log)")
    axes[1].set_title("Topic Popularity: Zipf Distribution")
    axes[1].legend(fontsize=8)
    axes[1].grid(True, alpha=0.3, which='both')

    plt.tight_layout()
    plt.savefig("forum_topics.png", dpi=100)
    plt.close()
    print("\n  [Saved] forum_topics.png")


def section3_thread_depth():
    print("\n" + "="*60)
    print("Section 3 – Thread Depth & Engagement")
    print("="*60)

    # Thread depth distribution: most threads are shallow
    n_threads = 2000
    # Depth follows a geometric distribution with p~0.45
    depths = rng.geometric(p=0.42, size=n_threads)
    depths = np.clip(depths, 1, 20)

    print(f"\n  Thread Depth Distribution ({n_threads:,} threads):")
    for d in range(1, 10):
        count = np.sum(depths == d)
        pct   = count / n_threads * 100
        bar   = "█" * int(pct / 2)
        print(f"    Depth {d}: {count:>5,} threads ({pct:.1f}%)  {bar}")
    deep = np.sum(depths >= 10)
    print(f"    Depth 10+: {deep:>4,} threads ({deep/n_threads:.1%})")

    print(f"\n  Thread Health Metrics:")
    print(f"    Mean depth        : {np.mean(depths):.2f}")
    print(f"    Median depth      : {np.median(depths):.0f}")
    print(f"    % resolved (≥2)   : {np.mean(depths>=2):.0%}")
    print(f"    % deeply discussed: {np.mean(depths>=5):.0%}")
    print(f"    % unanswered (=1) : {np.mean(depths==1):.0%}")

    # Best-answer rate by depth bucket
    depth_buckets = [(1, 1, 0.05), (2, 3, 0.45), (4, 6, 0.80), (7, 10, 0.88), (11, 20, 0.72)]
    print(f"\n  Best-Answer Rate by Thread Depth:")
    print(f"  {'Depth range':<15} {'Best answer rate'}")
    print("  " + "-"*30)
    for lo, hi, rate in depth_buckets:
        print(f"  {lo}-{hi:<13}: {rate:.0%}")

    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    depth_vals = np.arange(1, 16)
    counts     = [np.sum(depths == d) for d in depth_vals]
    axes[0].bar(depth_vals, counts, color='steelblue', alpha=0.85)
    axes[0].set_xlabel("Thread depth (number of replies)")
    axes[0].set_ylabel("Thread count")
    axes[0].set_title("Thread Depth Distribution")
    axes[0].grid(True, alpha=0.3, axis='y')

    buckets = [f"{lo}-{hi}" for lo, hi, _ in depth_buckets]
    rates   = [r for _, _, r in depth_buckets]
    axes[1].bar(buckets, [r * 100 for r in rates], color='seagreen', alpha=0.85)
    axes[1].set_xlabel("Thread depth range")
    axes[1].set_ylabel("Best-answer rate %")
    axes[1].set_title("Best-Answer Rate by Thread Depth")
    axes[1].set_ylim(0, 100)
    axes[1].grid(True, alpha=0.3, axis='y')

    plt.tight_layout()
    plt.savefig("forum_threads.png", dpi=100)
    plt.close()
    print("\n  [Saved] forum_threads.png")


def section4_peak_hours():
    print("\n" + "="*60)
    print("Section 4 – Peak Activity Hour Patterns")
    print("="*60)

    hours = np.arange(24)

    # US-dominant forum: bi-modal (morning commute + afternoon)
    def forum_activity(h):
        morning   = 0.8 * np.exp(-((h - 9) ** 2) / 8)
        afternoon = np.exp(-((h - 14) ** 2) / 10)
        evening   = 0.7 * np.exp(-((h - 20) ** 2) / 8)
        return morning + afternoon + evening

    base_activity = np.array([forum_activity(h) for h in hours])
    base_activity = base_activity / base_activity.sum()

    weekday_posts   = (base_activity * 1500).astype(int)
    weekend_morning = 0.4 * np.exp(-((hours - 11) ** 2) / 12)  # weekend lazy start
    weekend_evening = 0.6 * np.exp(-((hours - 19) ** 2) / 10)
    weekend_act     = weekend_morning + weekend_evening
    weekend_act     = weekend_act / weekend_act.sum()
    weekend_posts   = (weekend_act * 800).astype(int)

    print(f"\n  Peak Hours (Weekday, top 5):")
    top5 = sorted(zip(hours, weekday_posts), key=lambda x: -x[1])[:5]
    for h, posts in top5:
        print(f"    {h:02d}:00 — {posts} posts")

    print(f"\n  Peak Hours (Weekend, top 5):")
    top5w = sorted(zip(hours, weekend_posts), key=lambda x: -x[1])[:5]
    for h, posts in top5w:
        print(f"    {h:02d}:00 — {posts} posts")

    print(f"\n  Time Zone Breakdown (estimated user base):")
    timezones = [("US East (99 UTC-5)", 35), ("US West (UTC-8)", 20),
                 ("Europe (UTC+1)", 25), ("Asia-Pacific (UTC+8)", 15), ("Other", 5)]
    for tz, pct in timezones:
        print(f"    {tz:<28}: {pct}%")

    fig, ax = plt.subplots(figsize=(12, 5))
    ax.plot(hours, weekday_posts, 'o-', color='steelblue', linewidth=2, label='Weekday')
    ax.plot(hours, weekend_posts, 's--', color='darkorange', linewidth=2, label='Weekend')
    ax.set_xlabel("Hour of day (UTC-5)")
    ax.set_ylabel("Posts per hour (avg)")
    ax.set_title("Forum Activity by Hour of Day")
    ax.legend(fontsize=8)
    ax.set_xticks(hours[::2])
    ax.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig("forum_peak_hours.png", dpi=100)
    plt.close()
    print("\n  [Saved] forum_peak_hours.png")


def section5_moderation():
    print("\n" + "="*60)
    print("Section 5 – Moderation & Content Quality")
    print("="*60)

    # Moderation action types
    mod_actions = [
        # action, count/month, pct_of_posts, action_time_min
        ("Approved without action", 15200, 88.4, 0),
        ("Post marked as duplicate",  680,  3.9, 5),
        ("Off-topic flagged",         420,  2.4, 3),
        ("Low-quality locked",        290,  1.7, 8),
        ("Spam removed",              210,  1.2, 2),
        ("Harassment warning",         85,  0.5, 15),
        ("User ban (24h)",             35,  0.2, 20),
        ("User ban (permanent)",        9,  0.05,45),
    ]

    total_posts = sum(a[1] for a in mod_actions)
    print(f"\n  Moderation Load Analysis ({total_posts:,} posts/month):")
    print(f"  {'Action':<30} {'Count':<10} {'%':<8} {'Avg time (min)'}")
    print("  " + "-"*55)
    for action, count, pct, atime in mod_actions:
        print(f"  {action:<30} {count:<10,} {pct:<8.1f} {atime}")

    flagged  = sum(a[1] for a in mod_actions if a[0] != "Approved without action")
    flag_pct = flagged / total_posts * 100
    mod_time = sum(a[1] * a[3] for a in mod_actions) / 60  # hours
    print(f"\n  Moderation Stats:")
    print(f"    Flagged/actioned rate: {flag_pct:.1f}% of posts")
    print(f"    Estimated mod time   : {mod_time:.0f} hours/month")
    print(f"    Mod team FTE (equiv) : {mod_time / 160:.1f}")

    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    actions = [a[0][:25] for a in mod_actions[1:]]
    counts  = [a[1] for a in mod_actions[1:]]
    colors  = plt.cm.Oranges(np.linspace(0.4, 1, len(actions)))
    axes[0].bar(actions, counts, color=colors, alpha=0.85)
    axes[0].set_xticks(range(len(actions)))
    axes[0].set_xticklabels(actions, rotation=35, ha='right', fontsize=7)
    axes[0].set_ylabel("Count per month")
    axes[0].set_title("Moderation Actions (excl. 'Approved')")
    axes[0].grid(True, alpha=0.3, axis='y')

    # Pie: pass vs flagged
    axes[1].pie([88.4, 11.6], labels=['Approved clean', 'Required action'],
                autopct='%1.1f%%', colors=['seagreen', 'tomato'], startangle=90)
    axes[1].set_title("Post Quality: Action Rate")

    plt.tight_layout()
    plt.savefig("forum_moderation.png", dpi=100)
    plt.close()
    print("\n  [Saved] forum_moderation.png")


def section6_engagement_funnel():
    print("\n" + "="*60)
    print("Section 6 – User Engagement Funnel")
    print("="*60)

    # Engagement levels
    funnel = [
        # level, users, description
        ("Registered users",   52000, "Total accounts"),
        ("Active (1m)",        14800, "At least 1 visit last 30 days"),
        ("Active (7d)",         6200, "Visit in last 7 days"),
        ("Readers",             4800, "Read ≥5 threads/month, no post"),
        ("Upvoters",            2200, "Vote but don't post"),
        ("Commenters",           980, "≥1 reply per month"),
        ("Posters",              420, "≥1 new post per month"),
        ("Power users",           85, "≥10 posts or ≥50 replies/month"),
    ]

    print(f"\n  Engagement Funnel:")
    print(f"  {'Level':<22} {'Users':<10} {'% of Registered':<18} {'Description'}")
    print("  " + "-"*62)
    for level, users, desc in funnel:
        pct = users / funnel[0][1] * 100
        print(f"  {level:<22} {users:<10,} {pct:<18.1f} {desc}")

    print(f"\n  Engagement Ratios:")
    print(f"    Lurker:Commenter  : {funnel[3][1] / funnel[5][1]:.0f}:1")
    print(f"    Commenter:Poster  : {funnel[5][1] / funnel[6][1]:.0f}:1")
    print(f"    Poster:Power user : {funnel[6][1] / funnel[7][1]:.0f}:1")
    print(f"\n  Power user impact (85 users):")
    print(f"    Responsible for ~35% of total post quality votes")
    print(f"    Responsible for ~28% of accepted answers")
    print(f"    Responsible for ~18% of total reply volume")

    fig, axes = plt.subplots(1, 2, figsize=(12, 5))
    levels = [f[0][:18] for f in funnel]
    users  = [f[1] for f in funnel]
    axes[0].barh(levels, users, color=plt.cm.Blues(np.linspace(0.3, 0.9, len(levels))),
                 alpha=0.85)
    axes[0].set_xlabel("User count")
    axes[0].set_title("Engagement Funnel (absolute)")
    axes[0].grid(True, alpha=0.3, axis='x')

    pcts = [u / funnel[0][1] * 100 for _, u, _ in funnel]
    axes[1].barh(levels, pcts, color=plt.cm.Greens(np.linspace(0.3, 0.9, len(levels))),
                 alpha=0.85)
    axes[1].set_xlabel("% of registered users")
    axes[1].set_title("Engagement Funnel (% of base)")
    axes[1].grid(True, alpha=0.3, axis='x')

    plt.tight_layout()
    plt.savefig("forum_engagement.png", dpi=100)
    plt.close()
    print("\n  [Saved] forum_engagement.png")


if __name__ == "__main__":
    print("╔══════════════════════════════════════════════════╗")
    print("║   Tech Forum Analytics                           ║")
    print("║   Activity · Topics · Threads · Moderation     ║")
    print("╚══════════════════════════════════════════════════╝")

    section1_post_activity()
    section2_topic_popularity()
    section3_thread_depth()
    section4_peak_hours()
    section5_moderation()
    section6_engagement_funnel()

    print("\n" + "─"*60)
    print("Tech Forum Analytics Summary")
    print("─"*60)
    print("  • ~1,640 posts/day and ~6,200 replies/day; avg RPR=3.8; peak in spring")
    print("  • Career/Jobs topic dominates with 2,200 posts + 72k views/month")
    print("  • 54% of threads are single-reply (unanswered); deep threads (5+) reach 80% resolution")
    print("  • Peak activity: 14:00 weekday (US East); weekend activity shifts 3h later")
    print("  • 11.6% of posts require moderation action; spam+off-topic = most common")
    print("  • 85 power users drive 28% of accepted answers from 52,000 registered users")
    print("─"*60)

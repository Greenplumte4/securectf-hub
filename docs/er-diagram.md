# SecureCTF 数据库 ER 图

```mermaid
erDiagram

USERS {
    int id
    string username
    string email
    string password_hash
    string role
    int score
    datetime created_at
}

EMAIL_CODES {
    int id
    string email
    string code
    datetime expire_at
    datetime last_sent_at
    boolean used
}

CONTESTS {
    int id
    string title
    string description
    datetime start_time
    datetime end_time
    boolean rank_visible
    string status
}

CHALLENGES {
    int id
    int contest_id
    string title
    string description
    string category
    string hint
    string attachment_url
    string flag_hash
    int score
}

SUBMISSIONS {
    int id
    int user_id
    int challenge_id
    string submitted_flag
    boolean is_correct
    int score_awarded
    datetime created_at
    string ip
}

USERS ||--o{ SUBMISSIONS : submits
CHALLENGES ||--o{ SUBMISSIONS : receives
CONTESTS ||--o{ CHALLENGES : contains




namespace BookSkillsTracker.API.Models
{
    public class UserBookDto
    {
        public Guid Id { get; set; }
        public Guid BookId { get; set; }
        public string BookTitle { get; set; } = string.Empty;
        public string BookAuthor { get; set; } = string.Empty;
        public string? BookCoverImageUrl { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public int? Rating { get; set; }
        public string? Notes { get; set; }
        public List<string> Skills { get; set; } = new List<string>();
    }
}

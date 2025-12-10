namespace BookSkillsTracker.Application.Books.Queries.GetBookList
{
    public class BookLookupDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Author { get; set; } = string.Empty;
        public string? CoverImageUrl { get; set; }
        public List<string> Skills { get; set; } = new List<string>();
    }
}
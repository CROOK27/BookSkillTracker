using System.Collections.Generic;

namespace BookSkillsTracker.Application.Books.Queries.GetBookList
{
    public class BookListVm
    {
        public IList<BookLookupDto> Books { get; set; } = new List<BookLookupDto>();
    }
}
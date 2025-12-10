using BookSkillsTracker.Application.Books.Commands.UpdateBook;
using System;
using System.Collections.Generic;
using System.Text;

namespace BookSkillsTracker.Application.BookSkills.Queries.GetUserBooks
{
    public class UserBookListVm
    {
        public IList<UserBookDto> UserBooks { get; set; } = new List<UserBookDto>();
    }
}

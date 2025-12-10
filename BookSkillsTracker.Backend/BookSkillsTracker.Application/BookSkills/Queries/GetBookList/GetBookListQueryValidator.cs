using FluentValidation;

namespace BookSkillsTracker.Application.Books.Queries.GetBookList
{
    public class GetBookListQueryValidator : AbstractValidator<GetBookListQuery>
    {
        public GetBookListQueryValidator()
        {

            RuleFor(x => x.Search)
                .MaximumLength(200)
                .When(x => !string.IsNullOrEmpty(x.Search))
                .WithMessage("Search query cannot exceed 200 characters.");

            RuleFor(x => x.Skill)
                .MaximumLength(100)
                .When(x => !string.IsNullOrEmpty(x.Skill))
                .WithMessage("Skill filter cannot exceed 100 characters.");

            RuleFor(x => x.Category)
                .MaximumLength(50)
                .When(x => !string.IsNullOrEmpty(x.Category))
                .WithMessage("Category filter cannot exceed 50 characters.");
        }
    }
}
using FluentValidation;

namespace BookSkillsTracker.Application.Books.Commands.DeleteBook
{
    public class DeleteBookCommandValidator : AbstractValidator<DeleteBookCommand>
    {
        public DeleteBookCommandValidator()
        {
            RuleFor(v => v.Id)
                .NotEmpty().WithMessage("Id книги обязательно")
                .NotEqual(Guid.Empty).WithMessage("Id книги не может быть пустым");
        }
    }
}
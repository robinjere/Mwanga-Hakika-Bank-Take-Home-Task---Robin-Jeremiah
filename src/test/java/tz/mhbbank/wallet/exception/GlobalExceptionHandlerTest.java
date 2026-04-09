package tz.mhbbank.wallet.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.core.MethodParameter;

import static org.assertj.core.api.Assertions.assertThat;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void handleConflict_returns409() {
        ProblemDetail pd = handler.handleConflict(new ConflictException("Email already registered"));
        assertThat(pd.getStatus()).isEqualTo(HttpStatus.CONFLICT.value());
        assertThat(pd.getDetail()).isEqualTo("Email already registered");
        assertThat(pd.getTitle()).isEqualTo("Conflict");
    }

    @Test
    void handleNotFound_returns404() {
        ProblemDetail pd = handler.handleNotFound(new NotFoundException("Wallet not found"));
        assertThat(pd.getStatus()).isEqualTo(HttpStatus.NOT_FOUND.value());
        assertThat(pd.getDetail()).isEqualTo("Wallet not found");
    }

    @Test
    void handleUnauthorized_returns401() {
        ProblemDetail pd = handler.handleUnauthorized(new UnauthorizedException("Invalid credentials"));
        assertThat(pd.getStatus()).isEqualTo(HttpStatus.UNAUTHORIZED.value());
        assertThat(pd.getDetail()).isEqualTo("Invalid credentials");
    }

    @Test
    void handleInsufficientBalance_returns422() {
        ProblemDetail pd = handler.handleInsufficientBalance(
                new InsufficientBalanceException("Insufficient balance"));
        assertThat(pd.getStatus()).isEqualTo(HttpStatus.UNPROCESSABLE_ENTITY.value());
        assertThat(pd.getDetail()).isEqualTo("Insufficient balance");
    }

    @Test
    void handleValidation_returns400() {
        ProblemDetail pd = handler.handleValidation(
                new WalletValidationException("Amount below minimum: 1000 TZS"));
        assertThat(pd.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST.value());
        assertThat(pd.getDetail()).contains("minimum");
    }

    @Test
    void handleMethodArgumentNotValid_returns400WithFieldErrors() throws NoSuchMethodException {
        BeanPropertyBindingResult bindingResult =
                new BeanPropertyBindingResult(new Object(), "transferRequest");
        bindingResult.addError(new FieldError("transferRequest", "amount", "must not be null"));
        bindingResult.addError(new FieldError("transferRequest", "receiverWalletId", "must not be null"));

        MethodParameter methodParam = new MethodParameter(
                GlobalExceptionHandlerTest.class.getDeclaredMethod("handleMethodArgumentNotValid_returns400WithFieldErrors"), -1);
        MethodArgumentNotValidException ex = new MethodArgumentNotValidException(methodParam, bindingResult);

        ProblemDetail pd = handler.handleMethodArgumentNotValid(ex);
        assertThat(pd.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST.value());
        assertThat(pd.getProperties()).containsKey("fieldErrors");
    }

    @Test
    void handleGeneric_returns500_neverLeaksInternalDetails() {
        ProblemDetail pd = handler.handleGeneric(new RuntimeException("NullPointerException at line 42"));
        assertThat(pd.getStatus()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR.value());
        assertThat(pd.getDetail()).isEqualTo("An unexpected error occurred");
        assertThat(pd.getDetail()).doesNotContain("NullPointerException");
    }

    @Test
    void handleMissingHeader_returns400() throws NoSuchMethodException {
        MethodParameter methodParam = new MethodParameter(
                GlobalExceptionHandlerTest.class.getDeclaredMethod("handleMissingHeader_returns400"), -1);
        MissingRequestHeaderException ex = new MissingRequestHeaderException("Idempotency-Key", methodParam);
        ProblemDetail pd = handler.handleMissingHeader(ex);
        assertThat(pd.getStatus()).isEqualTo(HttpStatus.BAD_REQUEST.value());
    }
}
